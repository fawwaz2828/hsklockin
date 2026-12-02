// Daftar semua teks yang perlu audio edge-tts, dibaca langsung dari data proyek.
// Dipanggil oleh scripts/generate_audio.py: node scripts/audio-texts.mjs → JSON di stdout.
// { jobs: [{ voice, hash, text, level, kind, rate }], words: [{ h, p, ttsText, level }] }
// kind: word (kata), ex (contoh di kartu), exx (5 contoh tambahan), line (dialog Menyimak), order (kalimat Susun)
import { readFileSync } from "fs";
import { fileURLToPath, pathToFileURL } from "url";
import path from "path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const imp = p => import(pathToFileURL(path.join(ROOT, p)).href);

const { audioHash, sayText, WORD_DIR, ROLE_DIR } = await imp("src/lib/audioKey.js");
const { ALL, LESSONS } = await imp("src/data/lessons.js");
const { LEVELS, loadListening, itemLines } = await imp("src/data/listening/index.js");
const { ORDER_ITEMS } = await imp("src/data/order.js");

// kecepatan bicara edge-tts per jenis teks (kata sedikit lebih pelan supaya nada jelas)
const RATE = { word: "-10%", ex: "+0%", line: "+0%", order: "+0%", exx: "+0%" };

const levelOfSet = set => +set.split("-")[0];
const setOf = new Map(LESSONS.flatMap(L => L.words.map(w => [w, L.set])));

const jobs = new Map(); // "voice/hash" → job
const collide = [];
function add(voice, text, level, kind) {
  const hash = audioHash(text);
  const key = `${voice}/${hash}`;
  const old = jobs.get(key);
  if (old) {
    // teks yang sama sudah ada (mis. contoh tambahan = contoh di kartu) → pakai file yang sudah ada
    if (old.text !== text) collide.push(`${key}: "${old.text}" ≠ "${text}"`);
    if (level) old.level = old.level ? Math.min(old.level, level) : level; // beberapa level → level terendah
    return;
  }
  jobs.set(key, { voice, hash, text, level, kind, rate: RATE[kind] });
}

const words = [];
for (const w of ALL) {
  const level = levelOfSet(setOf.get(w));
  words.push({ h: w.h, p: w.p, ttsText: w.ttsText || "", level });
  add(WORD_DIR, sayText(w), level, "word");
}
for (const w of ALL) {
  if (!w.ex?.zh) continue;
  const level = levelOfSet(setOf.get(w));
  add(WORD_DIR, w.ex.zh, level, "ex");
}
for (const lv of LEVELS) for (const P of await loadListening(lv)) for (const item of P.items)
  for (const [who, text] of itemLines(P.key, item)) add(ROLE_DIR[who] ?? ROLE_DIR[""], text, lv, "line");
// kalimat Susun (tanpa level HSK → level 0: ikut saat generate tanpa --level)
for (const it of ORDER_ITEMS) add(WORD_DIR, it.answer, 0, "order");
// 5 contoh kalimat tambahan per hanzi (public/examples/hsk{n}.json)
for (const lv of LEVELS) {
  const ex = JSON.parse(readFileSync(path.join(ROOT, "public", "examples", `hsk${lv}.json`), "utf8"));
  for (const list of Object.values(ex)) for (const [zh] of list) add(WORD_DIR, zh, lv, "exx");
}

if (collide.length) {
  console.error("Hash bentrok (teks berbeda, nama file sama):\n" + collide.join("\n"));
  process.exit(2);
}
process.stdout.write(JSON.stringify({ jobs: [...jobs.values()], words }));
