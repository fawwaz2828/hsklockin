// Bank bacaan (阅读) per level HSK, dimuat terpisah (dynamic import) supaya bundle utama tetap kecil.
// Semua bacaan ditulis sendiri dengan gaya HSK (bukan soal ujian asli).
// Format: { title, text, tr: [id, en], qs: [{ q, opts: [...], ans: indeks benar, qt: [id, en] }] }
const LOADERS = {
  1: () => import("./hsk1.js"),
  2: () => import("./hsk2.js"),
  3: () => import("./hsk3.js"),
  4: () => import("./hsk4.js"),
};
export const LEVELS = [1, 2, 3, 4];

const cache = new Map();
/** Muat bacaan satu level → [{ id, level, ...passage }] */
export function loadReading(lv) {
  if (!cache.has(lv)) cache.set(lv, LOADERS[lv]().then(m => m.default.map((p, i) => ({ id: `r${lv}-${i}`, level: lv, ...p }))));
  return cache.get(lv);
}
