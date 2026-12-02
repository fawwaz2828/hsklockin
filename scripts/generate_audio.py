"""Buat audio pengucapan dengan edge-tts → public/audio/{suara}/{hash}.mp3 (file statis, di-commit).

usage:
  python scripts/generate_audio.py                  # semua: kata, contoh kalimat, 5 contoh tambahan, kalimat Susun, dialog Menyimak
  python scripts/generate_audio.py --level 1        # hanya teks HSK 1 (kalimat Susun tidak punya level → hanya ikut tanpa --level)
  python scripts/generate_audio.py --voice cowok    # hanya suara cowok (Yunxi, pria di dialog Menyimak); cewek = Xiaoxiao
  python scripts/generate_audio.py --force          # buat ulang walau file sudah ada
  python scripts/generate_audio.py --prune          # hapus file yang tidak dipakai lagi (teks berubah/dihapus)
  python scripts/generate_audio.py --report-only    # hanya tulis audio-report.md (tanpa generate)

Suara: semua teks memakai Xiaoxiao (cewek); Yunxi (cowok) hanya untuk baris pria di dialog Menyimak.
Daftar teks dibaca dari data proyek lewat `node scripts/audio-texts.mjs` (hash dihitung di sana, sama dengan app).
Incremental: file yang sudah ada & tercatat di scripts/audio-manifest.json dengan teks + kecepatan yang sama di-skip.
Selesai → public/audio/index.json (kata, contoh di kartu, Susun, Menyimak) + public/audio/index-extra.json
(5 contoh tambahan), dimuat app saat audio dibutuhkan, dan audio-report.md (kata yang perlu dicek pelafalannya).
Butuh: pip install -r requirements.txt (edge-tts) dan Node.js.
"""
import argparse
import asyncio
import json
import random
import subprocess
import sys
import time
from collections import defaultdict
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / "public" / "audio"
MANIFEST = ROOT / "scripts" / "audio-manifest.json"
INDEX = AUDIO / "index.json"
INDEX_EXTRA = AUDIO / "index-extra.json"
REPORT = ROOT / "audio-report.md"

VOICES = {  # folder → suara edge-tts
    "xiaoxiao": "zh-CN-XiaoxiaoNeural",
    "yunxi": "zh-CN-YunxiNeural",
}
VOICE_ARG = {"cewek": "xiaoxiao", "cowok": "yunxi"}
CONCURRENCY = 5
RETRIES = 5
TIMEOUT = 60  # detik per file

# 多音字 umum yang sering salah dibaca TTS (untuk laporan)
POLYPHONES = set("了还行长得觉重好为都着地的乐和种便更少大中正数教看没要应当兴传调假空朝差处干分发几间将角结卡累落难切散色似说相像扎占只转作背薄藏曾称冲答倒度斗肚恶缝供冠喝横划会济系夹降尽劲句看可空量率论蒙模宁片仆铺强亲曲圈任丧扇上省盛似宿趟提挑帖头吐为喂相削血压咽要应与载择涨着正挣只中种转");


def key_of(j):
    return f'{j["voice"]}/{j["hash"]}'


def path_of(j):
    return AUDIO / j["voice"] / f'{j["hash"]}.mp3'


def load_jobs():
    out = subprocess.run(["node", str(ROOT / "scripts" / "audio-texts.mjs")], cwd=ROOT,
                         capture_output=True, text=True, encoding="utf-8")
    if out.returncode != 0:
        sys.exit("audio-texts.mjs gagal:\n" + out.stderr)
    return json.loads(out.stdout)


def load_manifest():
    try:
        return json.loads(MANIFEST.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {}


def save_manifest(man):
    MANIFEST.write_text(json.dumps(dict(sorted(man.items())), ensure_ascii=False, indent=0), encoding="utf-8")


async def synth(job, path):
    """Satu file, dengan retry + backoff eksponensial. Ditulis ke .part dulu supaya file setengah jadi tidak tertinggal."""
    tmp = path.with_suffix(".part")
    for attempt in range(1, RETRIES + 1):
        try:
            # batas waktu per request: koneksi yang macet tidak boleh menahan slot paralel selamanya
            await asyncio.wait_for(
                edge_tts.Communicate(job["text"], VOICES[job["voice"]], rate=job["rate"]).save(str(tmp)), TIMEOUT)
            if tmp.stat().st_size < 500:
                raise RuntimeError("file audio kosong")
            tmp.replace(path)
            return None
        except Exception as e:  # noqa: BLE001 — jaringan/edge-tts bisa melempar macam-macam
            if attempt == RETRIES:
                tmp.unlink(missing_ok=True)
                return f"{type(e).__name__}: {e}"
            await asyncio.sleep(min(30, 2 ** attempt) + random.random())


async def run(todo, man, stats):
    sem = asyncio.Semaphore(CONCURRENCY)
    done = 0
    t0 = time.time()

    async def one(job):
        nonlocal done
        async with sem:
            err = await synth(job, path_of(job))
        done += 1
        if err:
            stats["gagal"].append(f'{key_of(job)} "{job["text"]}" → {err}')
        else:
            stats["dibuat"] += 1
            man[key_of(job)] = {"text": job["text"], "rate": job["rate"]}
        if done % 50 == 0 or done == len(todo):
            save_manifest(man)  # progres aman kalau dihentikan di tengah jalan
            rate = done / max(time.time() - t0, 0.1)
            left = (len(todo) - done) / max(rate, 0.01) / 60
            print(f"  {done}/{len(todo)}  ({rate:.1f} file/detik, ±{left:.0f} menit lagi)", flush=True)

    await asyncio.gather(*(one(j) for j in todo))


def write_indexes(all_jobs):
    """Daftar file yang benar-benar ada, per suara → dimuat app (lazy). 5 contoh tambahan di file terpisah."""
    idx = {INDEX: defaultdict(list), INDEX_EXTRA: defaultdict(list)}
    for j in all_jobs:
        if path_of(j).exists():
            idx[INDEX_EXTRA if j["kind"] == "exx" else INDEX][j["voice"]].append(j["hash"])
    for f, d in idx.items():
        f.write_text(json.dumps({v: " ".join(sorted(h)) for v, h in sorted(d.items())}), encoding="utf-8")
    return {f.name: sum(len(h) for h in d.values()) for f, d in idx.items()}


def write_report(words):
    """Laporan untuk dicek manual: kata 1 karakter, kata dengan 多音字, dan hanzi dengan beberapa bacaan."""
    readings = defaultdict(set)
    tts = defaultdict(set)
    for w in words:
        readings[w["h"]].add(w["p"])
        tts[w["h"]].add(w["ttsText"] or w["h"])
    seen = {}
    for w in words:
        seen.setdefault(w["h"], w)

    lines = ["# Laporan pelafalan audio", "",
             "Cek manual dengan memutar audionya. Kalau salah baca, isi field `ttsText` di `src/data/lessons.js`",
             "(kata/frasa yang memaksa bacaan yang benar), lalu jalankan `npm run audio:generate` lagi.", ""]

    multi = [h for h, ps in readings.items() if len(ps) > 1 and len(tts[h]) < len(ps)]
    lines += [f"## A. Hanzi dengan beberapa bacaan tapi audionya sama ({len(multi)}) — WAJIB dicek", "",
              "Entri ini berbagi satu file audio, jadi minimal satu bacaannya pasti salah sampai diberi `ttsText` berbeda.", ""]
    lines += [f"- **{h}** — {' / '.join(sorted(readings[h]))}" for h in sorted(multi)] or ["- (tidak ada)"]

    one = sorted((w for w in seen.values() if len(w["h"]) == 1), key=lambda w: (w["level"], w["p"]))
    lines += ["", f"## B. Kata 1 karakter ({len(one)})", "", "Satu karakter tanpa konteks paling sering salah nada/bacaan.", ""]
    for lv in sorted({w["level"] for w in one}):
        row = [f'{w["h"]} {w["p"]}' + (f' → {w["ttsText"]}' if w["ttsText"] else "") for w in one if w["level"] == lv]
        lines += [f"**HSK {lv}:** " + " · ".join(row), ""]

    poly = sorted((w for w in seen.values() if len(w["h"]) > 1 and POLYPHONES & set(w["h"])), key=lambda w: (w["level"], w["p"]))
    lines += [f"## C. Kata ≥2 karakter yang mengandung 多音字 umum ({len(poly)})", ""]
    for lv in sorted({w["level"] for w in poly}):
        row = [f'{w["h"]} {w["p"]}' + (f' → {w["ttsText"]}' if w["ttsText"] else "") for w in poly if w["level"] == lv]
        lines += [f"**HSK {lv}:** " + " · ".join(row), ""]
    REPORT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return len(multi), len(one), len(poly)


def main():
    ap = argparse.ArgumentParser(description="Generate audio edge-tts untuk HSK Lock-in")
    ap.add_argument("--force", action="store_true", help="buat ulang walau file sudah ada")
    ap.add_argument("--level", type=int, choices=[1, 2, 3, 4], help="hanya teks level HSK ini")
    ap.add_argument("--voice", choices=list(VOICE_ARG), help="hanya satu suara")
    ap.add_argument("--prune", action="store_true", help="hapus file yang tidak dipakai lagi")
    ap.add_argument("--report-only", action="store_true", help="hanya tulis audio-report.md")
    args = ap.parse_args()

    data = load_jobs()
    all_jobs = data["jobs"]
    report = write_report(data["words"])
    print(f"Laporan pelafalan → {REPORT.name}: {report[0]} hanzi beberapa bacaan, {report[1]} kata 1 karakter, {report[2]} kata dgn 多音字")
    if args.report_only:
        return

    jobs = [j for j in all_jobs
            if (not args.level or j["level"] == args.level)
            and (not args.voice or j["voice"] == VOICE_ARG[args.voice])]
    man = load_manifest()
    todo, skipped = [], 0
    for j in jobs:
        entry = man.get(key_of(j))
        fresh = path_of(j).exists() and entry and entry["text"] == j["text"] and entry["rate"] == j["rate"]
        if fresh and not args.force:
            skipped += 1
        else:
            todo.append(j)
    for v in {j["voice"] for j in todo}:
        (AUDIO / v).mkdir(parents=True, exist_ok=True)

    print(f"{len(jobs)} teks dipilih: {len(todo)} dibuat, {skipped} sudah ada (skip). Paralel {CONCURRENCY}.")
    stats = {"dibuat": 0, "gagal": []}
    if todo:
        try:
            asyncio.run(run(todo, man, stats))
        finally:
            save_manifest(man)

    # file yang tidak dipakai lagi (teks berubah / dihapus dari data / folder suara lama)
    used = {key_of(j) for j in all_jobs}
    orphans = [p for d in AUDIO.iterdir() if d.is_dir() for p in d.glob("*.mp3") if f"{d.name}/{p.stem}" not in used]
    if args.prune:
        for p in orphans:
            p.unlink()
            man.pop(f"{p.parent.name}/{p.stem}", None)
        for d in AUDIO.iterdir():  # folder suara yang sudah kosong
            if d.is_dir() and not any(d.iterdir()):
                d.rmdir()
        save_manifest(man)

    counts = write_indexes(all_jobs)
    size = sum(p.stat().st_size for d in AUDIO.iterdir() if d.is_dir() for p in d.glob("*.mp3"))
    print("\n== Ringkasan ==")
    print(f"dibuat  : {stats['dibuat']}")
    print(f"di-skip : {skipped}")
    print(f"gagal   : {len(stats['gagal'])}")
    for g in stats["gagal"][:20]:
        print("  - " + g)
    if orphans and not args.prune:
        print(f"tidak dipakai lagi: {len(orphans)} file (hapus dengan --prune)")
    elif orphans:
        print(f"dihapus (--prune): {len(orphans)} file")
    print(f"tersedia: {sum(1 for j in all_jobs if path_of(j).exists())} dari {len(all_jobs)} "
          f"({', '.join(f'{k} {n}' for k, n in counts.items())})")
    print(f"ukuran public/audio: {size / 1048576:.1f} MB")
    if stats["gagal"]:
        sys.exit(1)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
