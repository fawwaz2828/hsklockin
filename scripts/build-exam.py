"""Baca soal contoh HSK resmi di src/exam/ → src/exam/mock.json untuk tab Ujian (mock test).

usage: python scripts/build-exam.py
Butuh: pip install pypdf
Pola nama file (sama dengan paket resmi 样卷):
  HSK（四级）样卷.pdf          soal
  HSK（四级）样卷答案.pdf      kunci jawaban
  HSK（四级）样卷*.mp3         audio (听力 / 口试)
  HSK（四级）口语样卷.pdf/.mp3 tes berbicara
Semua file boleh ada di subfolder mana pun di dalam src/exam/.
src/exam/ ada di .gitignore: soal & kunci resmi tidak ikut ke GitHub/Vercel.
"""
import json
import re
import sys
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parent.parent
EXAM = ROOT / "src" / "exam"
# mock test cukup HSK 1–4 (file level 5–9 boleh tetap ada di src/exam, diabaikan)
LEVELS = {"一": 1, "二": 2, "三": 3, "四": 4}
CN_NUM = "一二三四五六七八九"


def text_of(pdf, pages=None):
    r = PdfReader(str(pdf))
    ps = r.pages if pages is None else r.pages[:pages]
    return "\n".join(p.extract_text() or "" for p in ps)


def rel(p):
    return p.relative_to(EXAM).as_posix()


def parse_cover(text):
    """'1．听力（32 题，约 20 分钟）' → [{name, count, minutes}]"""
    secs = []
    for m in re.finditer(r"\d[．.]\s*([^\s（(]+)\s*[（(]\s*(\d+)\s*题(?:\s*[，,]\s*约?\s*(\d+(?:\.\d+)?)\s*分钟)?", text):
        secs.append({"name": m.group(1), "count": int(m.group(2)), "minutes": float(m.group(3)) if m.group(3) else None})
    total = re.search(r"全部考试约\s*(\d+)\s*分钟", text)
    return secs, int(total.group(1)) if total else None


ITEM = re.compile(r"(\d{1,3})\s*(?:．\s*|\.\s+)(.+?)(?=\s+\d{1,3}\s*(?:．|\.\s)|\s*$)")


def parse_key(text):
    """Kunci jawaban → list of {n, val, sec, part, ref} (sec/part = urutan header di PDF)."""
    items, sec, part, ref = [], None, None, False
    sec_has_items = {}
    stacked = False  # header bagian bertumpuk (layout kolom level 7–9) → pakai rentang dari sampul
    for raw in text.splitlines():
        line = raw.strip()
        if not line or re.fullmatch(r"-?\s*\d+\s*-?", line) or "样卷答案" in line:
            continue
        m = re.match(r"^([一二三四五])、\s*(.+)$", line)
        if m:
            if sec is not None and not sec_has_items.get(sec):
                stacked = True
            sec, part, ref = re.sub(r"\s+", "", m.group(2)), None, False
            sec_has_items.setdefault(sec, False)
            continue
        m = re.match(r"^第\s*([一二三四五六七八九])\s*部\s*分", line)
        if m:
            part, ref = CN_NUM.index(m.group(1)) + 1, False
            continue
        if "参考答案" in line:
            ref = True
        if re.match(r"^第\s*\d+", line):  # "第 1～10 题 …" (judul kolom)
            continue
        for n, val in ITEM.findall(line):
            val = val.strip()
            if not val:
                continue
            items.append({"n": int(n), "val": val, "sec": sec, "part": part, "ref": ref})
            if sec:
                sec_has_items[sec] = True
    return items, stacked


def kind_of(val):
    v = val.strip("（）() ")
    if re.fullmatch(r"[A-G]", v):
        return "choice", v
    if v in ("√", "×", "〇", "○", "✓", "✗"):
        return "judge", {"✓": "√", "✗": "×", "○": "〇"}.get(v, v)
    if v in ("略", ""):
        return "open", None
    return "text", v


def build_written(level, paper, key_pdf, audios):
    cover, total = parse_cover(text_of(paper, 2))
    items, stacked = parse_key(text_of(key_pdf))
    by_n = {}
    # bagian (section) tiap soal: dari header kunci jawaban; kalau layout kolom (7–9) pakai rentang sampul
    starts, n0 = [], 1
    for s in cover:
        starts.append((n0, n0 + s["count"] - 1, s["name"]))
        n0 += s["count"]

    def cover_sec(n):
        for a, b, name in starts:
            if a <= n <= b:
                return name
        return starts[-1][2] if starts else "?"

    sections = []
    for i, s in enumerate(cover):
        a, b, _ = starts[i]
        key_items = [it for it in items if not stacked and it["sec"] and same_sec(it["sec"], s["name"])]
        if stacked or not key_items:
            mine = [it for it in items if a <= it["n"] <= b] if stacked else []
            offset = 0
        else:
            mine = key_items
            # kunci resmi kadang salah nomor (HSK 2 书写: 54–63, seharusnya 51–60) → geser ke nomor soal
            k0 = min(it["n"] for it in mine)
            offset = a - k0 if len(mine) <= s["count"] and k0 != a else 0
        for it in mine:
            n = it["n"] + offset
            k, ans = kind_of(it["val"])
            q = {"n": n, "type": k, "part": it["part"]}
            if ans is not None:
                q["ans"] = ans
            if k == "text" and (it["ref"] or len(ans) > 1):
                q["self"] = True  # jawaban acuan: dinilai sendiri
            by_n[n] = q
        for n in range(a, b + 1):  # soal tanpa kunci (esai/略) → isian bebas
            by_n.setdefault(n, {"n": n, "type": "open", "part": None})
        sections.append({"name": s["name"], "from": a, "to": b, "minutes": s["minutes"]})

    # pilihan jawaban per bagian+part: A..huruf terbesar yang muncul (minimal C); benar/salah: √ ×（〇 untuk 7–9）
    groups = {}
    for q in by_n.values():
        sec = cover_sec(q["n"])
        groups.setdefault((sec, q["part"]), []).append(q)
    for qs in groups.values():
        letters = [q["ans"] for q in qs if q["type"] == "choice"]
        if letters and level == 7:
            # 7–9 tidak punya header 第X部分: A–D biasa, A–G hanya di sekitar soal yang jawabannya E–G
            far = [q["n"] for q in qs if q["type"] == "choice" and q["ans"] > "D"]
            for q in qs:
                if q["type"] == "choice":
                    wide = far and min(far) - 2 <= q["n"] <= max(far) + 1
                    q["opts"] = list("ABCDEFG") if wide else list("ABCD")
        elif letters:
            top = max(max(letters), "C")
            opts = [chr(c) for c in range(ord("A"), ord(top) + 1)]
            for q in qs:
                if q["type"] == "choice":
                    q["opts"] = opts
        for q in qs:
            if q["type"] == "judge":
                q["opts"] = ["√", "×", "〇"] if level == 7 else ["√", "×"]

    name = "HSK 7–9" if level == 7 else f"HSK {level}"
    return {
        "id": f"w{level}", "kind": "written", "level": level, "title": name,
        "pdf": rel(paper), "key": rel(key_pdf), "audio": [rel(a) for a in audios],
        "minutes": total, "sections": sections,
        "questions": [by_n[n] for n in sorted(by_n)],
    }


def same_sec(a, b):
    """'书写' dan '写作' sama-sama bagian menulis."""
    norm = lambda s: "写" if "写" in s else s
    return norm(a) == norm(b)


def build_speaking(level, paper, audios):
    t = text_of(paper)
    cover = re.search(r"共\s*(\d+)\s*题", t)
    total = re.search(r"全部考试约\s*(\d+)\s*分钟", t)
    parts = [{"name": m.group(1), "count": int(m.group(2))}
             for m in re.finditer(r"\d[．.]\s*([^\s（(]+)\s*[（(]\s*(\d+)\s*题", t)]
    name = "HSK 7–9" if level == 7 else f"HSK {level}"
    return {
        "id": f"s{level}", "kind": "speaking", "level": level, "title": f"{name} 口语",
        "pdf": rel(paper), "audio": [rel(a) for a in audios],
        "minutes": int(total.group(1)) if total else None,
        "count": int(cover.group(1)) if cover else len(parts),
        "sections": parts,
    }


def main():
    if not EXAM.exists():
        sys.exit("folder src/exam belum ada")
    files = [p for p in EXAM.rglob("*") if p.is_file()]
    tests = []
    for zh, lv in LEVELS.items():
        tag = f"HSK（{zh}级）"
        paper = next((p for p in files if p.name == f"{tag}样卷.pdf"), None)
        key = next((p for p in files if p.name == f"{tag}样卷答案.pdf"), None)
        if paper and key:
            audios = sorted(p for p in files if p.suffix.lower() == ".mp3" and p.name.startswith(f"{tag}样卷"))
            # urutan audio: 听力 dulu, 口试 terakhir
            audios.sort(key=lambda p: ("口试" in p.name, p.name))
            tests.append(build_written(lv, paper, key, audios))
        sp = next((p for p in files if p.name == f"{tag}口语样卷.pdf"), None)
        if sp:
            audios = sorted(p for p in files if p.suffix.lower() == ".mp3" and p.name.startswith(f"{tag}口语样卷"))
            tests.append(build_speaking(lv, sp, audios))
    out = EXAM / "mock.json"
    out.write_text(json.dumps({"tests": tests}, ensure_ascii=False, indent=1), encoding="utf-8")
    for t in tests:
        if t["kind"] == "written":
            kinds = {}
            for q in t["questions"]:
                kinds[q["type"]] = kinds.get(q["type"], 0) + 1
            secs = " · ".join(f'{s["name"]} {s["from"]}–{s["to"]}' for s in t["sections"])
            print(f'{t["title"]:<8} {len(t["questions"])} soal {kinds}  [{secs}]  audio {len(t["audio"])}')
        else:
            print(f'{t["title"]:<8} {t["count"]} soal bicara  audio {len(t["audio"])}')
    print(f"→ {out.relative_to(ROOT)}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
