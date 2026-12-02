// Nama file audio edge-tts = hash dari teks yang diucapkan, jadi kata yang sama di HSK 2.0 & 3.0 cukup satu file.
// Dipakai bersama oleh app (speech.jsx) dan scripts/audio-texts.mjs → satu-satunya implementasi hash.
// File: public/audio/{suara}/{hash}.mp3

/** Kata, contoh kalimat, kalimat Susun: suara cewek (Xiaoxiao). */
export const WORD_DIR = "xiaoxiao";
/** Peran pembicara di soal menyimak → folder suara. Cowok (Yunxi) hanya untuk pria di dialog; narator = cewek. */
export const ROLE_DIR = { "女": "xiaoxiao", "男": "yunxi", "": "xiaoxiao" };

/** cyrb53: hash 53-bit (cukup untuk puluhan ribu teks tanpa bentrok) → 11 karakter base36. */
export function audioHash(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36).padStart(11, "0");
}

/** Teks yang diucapkan untuk sebuah kata: field opsional ttsText (pemaksa bacaan 多音字), selain itu hanzi-nya. */
export const sayText = w => w.ttsText || w.h;
