// Kamus kecil untuk fitur "blok hanzi → pinyin & arti".
// Arti diambil dari kosakata HSK 1–4 aplikasi ini (data/lessons.js). Pinyin untuk hanzi apa pun memakai
// pinyin-pro (dimuat saat pertama kali dibutuhkan, supaya bundle utama tetap kecil); pinyin-pro juga
// membaca 多音字 sesuai konteks (银行 yínháng vs 行不行 xíng bu xíng).
import { ALL } from "../data/lessons.js";
import { EXTRA } from "../data/gloss-extra.js";

const HAN = /[㐀-鿿豈-﫿]/;
export const hasHan = s => HAN.test(s);

// hanzi → { h, p, id, en } (kata yang sama di beberapa lesson/versi digabung; arti pertama yang dipakai)
let DICT = null, MAXLEN = 1;
function dict() {
  if (DICT) return DICT;
  DICT = new Map();
  for (const w of ALL) {
    if (!w.h || DICT.has(w.h)) continue;
    DICT.set(w.h, { h: w.h, p: w.p, id: w.id, en: w.en || w.id });
    MAXLEN = Math.max(MAXLEN, [...w.h].length);
  }
  // pelengkap: kata dasar / huruf fungsi yang tidak ada di daftar lesson (英语, 儿, nama marga, …)
  for (const [h, p, id, en] of EXTRA) if (!DICT.has(h)) { DICT.set(h, { h, p, id, en }); MAXLEN = Math.max(MAXLEN, [...h].length); }
  return DICT;
}

/**
 * Pecah teks menjadi kata memakai kamus HSK: pemrograman dinamis yang memilih pemenggalan dengan
 * huruf tak dikenal paling sedikit, lalu jumlah potong paling sedikit (十分钟 → 十 + 分钟, bukan 十分 + 钟).
 * Hasil: [{ h, entry|null, han: bool }]; huruf non-hanzi (tanda baca, angka) dikelompokkan jadi satu potong.
 */
export function segment(text) {
  const d = dict(), ch = [...text], out = [];
  for (let i = 0; i < ch.length;) {
    if (!HAN.test(ch[i])) {
      let j = i; while (j < ch.length && !HAN.test(ch[j])) j++;
      out.push({ h: ch.slice(i, j).join(""), entry: null, han: false }); i = j; continue;
    }
    let j = i; while (j < ch.length && HAN.test(ch[j])) j++;
    for (const h of bestSplit(ch.slice(i, j), d)) out.push({ h, entry: d.get(h) || null, han: true });
    i = j;
  }
  return out;
}
const UNKNOWN = 100; // biaya satu huruf di luar kamus (jauh lebih mahal dari satu potong tambahan)
function bestSplit(ch, d) {
  const n = ch.length, cost = Array(n + 1).fill(Infinity), from = Array(n + 1).fill(0);
  cost[0] = 0;
  for (let i = 0; i < n; i++) {
    if (cost[i] === Infinity) continue;
    for (let k = Math.min(MAXLEN, n - i); k >= 1; k--) {
      const s = ch.slice(i, i + k).join("");
      const c = cost[i] + (d.has(s) ? 1 : k === 1 ? 1 + UNKNOWN : Infinity);
      if (c < cost[i + k]) { cost[i + k] = c; from[i + k] = i; }
    }
  }
  const parts = [];
  for (let e = n; e > 0; e = from[e]) parts.unshift(ch.slice(from[e], e).join(""));
  return parts;
}

export const lookup = h => dict().get(h) || null;

// ---------- pinyin (pinyin-pro, dimuat malas) ----------
let pp = null, ppLoad = null;
export function loadPinyin() {
  if (pp) return Promise.resolve(pp);
  return (ppLoad ||= import("pinyin-pro").then(m => (pp = m)));
}
/** Pinyin bertanda nada untuk teks; kalau pinyin-pro belum siap, pakai pinyin kamus per kata. */
export function toPinyin(text) {
  if (pp) return pp.pinyin(text, { nonZh: "consecutive" }).replace(/\s+([，。！？、；：,.!?;:])/g, "$1");
  return segment(text).map(s => (s.entry ? s.entry.p : s.h)).join(" ");
}
/** Pinyin per hanzi untuk satu potong kata (untuk ruby), cadangan: pinyin kamus utuh di huruf pertama. */
export function charPinyin(word) {
  if (pp) return pp.pinyin(word, { type: "array" });
  const e = lookup(word), n = [...word].length;
  return e ? [e.p, ...Array(n - 1).fill("")] : Array(n).fill("");
}

/**
 * Hasil lengkap untuk teks yang diblok:
 * { text, pinyin, whole: entry|null, parts: [{ h, p, mean|null }] }
 * whole = teks persis ada di kamus. parts = rincian per kata (hanya hanzi).
 */
export function gloss(text, lang = "id") {
  const clean = text.replace(/\s+/g, "");
  const mean = e => (e ? (lang === "en" ? e.en : e.id) : null);
  const whole = lookup(clean);
  // pinyin per huruf dihitung dari seluruh teks sekaligus, supaya 多音字 dibaca sesuai konteks
  const arr = pp ? pp.pinyin(clean, { type: "array" }) : null;
  const parts = [], py = []; let i = 0;
  for (const s of segment(clean)) {
    const n = [...s.h].length;
    if (!s.han) { py.push(s.h); i += n; continue; }
    parts.push({
      h: s.h,
      // kata kamus: pinyin kamus (sudah benar untuk kata itu); selain itu: pinyin-pro sesuai konteks
      p: s.entry ? s.entry.p : arr ? arr.slice(i, i + n).join(" ") : "",
      mean: mean(s.entry),
    });
    py.push(" " + parts[parts.length - 1].p);
    i += n;
  }
  return {
    text: clean,
    // pinyin dikelompokkan per kata: "wǒmen qù yínháng"
    pinyin: whole ? whole.p : py.join("").trim(),
    whole: whole ? { ...whole, mean: mean(whole) } : null,
    parts,
  };
}
