// Audio pengucapan.
// 1. File edge-tts (public/audio/{suara}/{hash}.mp3, dibuat scripts/generate_audio.py): kata, contoh kalimat,
//    5 contoh tambahan, kalimat Susun, dan semua baris soal menyimak. Suara cewek (Xiaoxiao);
//    suara cowok (Yunxi) hanya untuk pria di dialog menyimak.
// 2. Selain itu (file belum dibuat): Web Speech API browser, suara Mandarin zh-CN.
// Daftar file (public/audio/index.json, index-extra.json untuk 5 contoh tambahan) baru dimuat saat dibutuhkan.
import { useEffect, useState, useSyncExternalStore } from "react";
import { audioHash, ROLE_DIR, WORD_DIR } from "./audioKey.js";

export { sayText } from "./audioKey.js";

const BASE = import.meta.env.BASE_URL;
const SLOW = 0.75; // kecepatan putar "pelan" untuk file audio

// ---------- indeks file audio (lazy) ----------
/** Satu indeks { suara: Set<hash> } yang dimuat sekali saat pertama kali dibutuhkan, + hook untuk render ulang. */
function lazyIndex(file) {
  let data = null, promise = null;
  const subs = new Set();
  const load = () => {
    if (!promise) {
      promise = fetch(BASE + "audio/" + file)
        .then(r => (r.ok ? r.json() : {}))
        .catch(() => ({}))
        .then(d => {
          data = Object.fromEntries(Object.entries(d).map(([v, s]) => [v, new Set(s ? s.split(" ") : [])]));
          subs.forEach(f => f());
          return data;
        });
    }
    return promise;
  };
  const sub = f => { subs.add(f); load(); return () => subs.delete(f); };
  return { get: () => data, load, use: () => useSyncExternalStore(sub, () => data) };
}
const MAIN = lazyIndex("index.json");          // kata, contoh di kartu, Susun, menyimak
const EXTRA = lazyIndex("index-extra.json");   // 5 contoh kalimat tambahan per hanzi

/** true kalau file audio dialog menyimak sudah dibuat (tidak perlu suara browser). */
export const useLinesReady = () => (MAIN.use()?.[ROLE_DIR[""]]?.size || 0) > 0;

const fileIn = (idx, dir, text) => (idx?.[dir]?.has(audioHash(text)) ? `${BASE}audio/${dir}/${audioHash(text)}.mp3` : null);
/** URL file untuk kata/kalimat (suara cewek), atau null. */
const wordUrl = text => fileIn(MAIN.get(), WORD_DIR, text) || fileIn(EXTRA.get(), WORD_DIR, text);
/** true kalau teks ini punya file audio. */
export const hasAudioFile = text => !!wordUrl(text);

// ---------- suara browser (cadangan) ----------
const synth = typeof window !== "undefined" ? window.speechSynthesis : null;
let voice = null;
let player = null; // satu-satunya <audio> yang sedang diputar
let seq = 0;       // naik setiap stopSpeaking → antrean/pemutaran lama berhenti

const isZh = v => /^zh[-_](CN|Hans)/i.test(v.lang) || /^cmn/i.test(v.lang);

// Pilih suara terbaik: suara "Natural"/online (Edge) > Google > suara lokal lainnya
function pickVoice() {
  if (!synth) return null;
  const zh = synth.getVoices().filter(isZh);
  const score = v => (/natural|online/i.test(v.name) ? 3 : /google/i.test(v.name) ? 2 : v.localService ? 1 : 0);
  voice = zh.sort((a, b) => score(b) - score(a))[0] || null;
  return voice;
}

/** true kalau browser punya suara Mandarin. Daftar suara dimuat async, jadi pakai hook. */
export function useHasVoice() {
  const [ok, setOk] = useState(() => !!pickVoice());
  useEffect(() => {
    if (!synth) return;
    const on = () => setOk(!!pickVoice());
    on();
    synth.addEventListener?.("voiceschanged", on);
    return () => synth.removeEventListener?.("voiceschanged", on);
  }, []);
  return ok;
}

function tts(text, rate) {
  if (!synth) return;
  if (!voice) pickVoice();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "zh-CN";
  if (voice) u.voice = voice;
  u.rate = rate;
  synth.speak(u);
}

export function stopSpeaking() {
  seq++;
  synth?.cancel();
  if (player) { player.pause(); player = null; }
}

/** Putar file; gagal dimuat/diputar → fallback(). */
function playFile(url, playbackRate, fallback, onEnd) {
  const a = new Audio(url);
  player = a;
  a.playbackRate = playbackRate;
  a.addEventListener("ended", () => { if (player === a) player = null; onEnd?.(); }, { once: true });
  a.addEventListener("error", () => { if (player === a) { player = null; fallback(); } }, { once: true });
  a.play().catch(err => { if (err?.name !== "AbortError" && player === a) { player = null; fallback(); } });
}

/**
 * Ucapkan teks Mandarin. rate < 0.8 = mode pelan (file diputar 0.75×; suara browser memakai rate ini).
 * extra: juga cari di indeks 5 contoh kalimat tambahan (dimuat saat pertama kali dibutuhkan).
 */
export function speak(text, rate = 0.85, { extra = false } = {}) {
  if (!text) return;
  stopSpeaking(); // audio baru menghentikan yang sedang diputar
  const my = seq;
  const go = () => {
    if (my !== seq) return; // sudah diganti suara lain selama indeks dimuat
    const url = wordUrl(text);
    if (!url) return tts(text, rate);
    playFile(url, rate < 0.8 ? SLOW : 1, () => tts(text, rate));
  };
  const wait = [MAIN.get() ? null : MAIN.load(), extra && !EXTRA.get() ? EXTRA.load() : null].filter(Boolean);
  wait.length ? Promise.all(wait).then(go) : go();
}

// Suara per jenis kelamin untuk dialog (cadangan browser). Edge punya Xiaoxiao (P) & Yunxi (L); Windows: Huihui (P);
// Chrome: Google 普通话 (P). Kalau tidak ada suara laki-laki, suara yang sama dipakai dengan nada lebih rendah.
const FEMALE = /xiaoxiao|xiaoyi|xiaohan|xiaomo|huihui|yaoyao|tingting|female|女/i;
const MALE = /yunxi|yunyang|yunjian|yunze|kangkang|male|男/i;
function genderVoices() {
  if (!synth) return {};
  const zh = synth.getVoices().filter(isZh);
  const score = v => (/natural|online/i.test(v.name) ? 3 : /google/i.test(v.name) ? 2 : 1);
  const best = re => zh.filter(v => re.test(v.name) && !(re === FEMALE && MALE.test(v.name))).sort((a, b) => score(b) - score(a))[0] || null;
  return { f: best(FEMALE), m: best(MALE) };
}

/**
 * Putar beberapa baris berurutan (dialog/narasi). lines: [[pembicara, teks], ...] dengan pembicara "女" / "男" / "" (narator).
 * Tiap baris memakai file edge-tts per peran (女 & narator: Xiaoxiao, 男: Yunxi) kalau ada, selain itu TTS browser.
 * onEnd setelah baris terakhir.
 */
export function speakLines(lines, { rate = 0.9, onEnd } = {}) {
  stopSpeaking();
  if (!lines.length) return;
  const my = seq;
  const start = () => {
    if (my !== seq) return;
    const { f, m } = genderVoices();
    if (!voice) pickVoice();
    const next = i => {
      if (my !== seq) return;           // dihentikan / diganti
      if (i >= lines.length) return onEnd?.();
      const [who, text] = lines[i];
      const done = () => next(i + 1);
      const viaTts = () => {
        if (my !== seq) return;
        if (!synth) return done();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "zh-CN";
        u.rate = rate;
        const v = who === "男" ? m || voice : who === "女" ? f || voice : voice;
        if (v) u.voice = v;
        if (who === "男" && !m) u.pitch = 0.55;   // tidak ada suara laki-laki → turunkan nada
        if (who === "女" && !f) u.pitch = 1.15;
        u.onend = done;
        synth.speak(u);
      };
      const url = fileIn(MAIN.get(), ROLE_DIR[who] ?? ROLE_DIR[""], text);
      if (!url) return viaTts();
      playFile(url, rate < 0.8 ? SLOW : 1, viaTts, done);
    };
    next(0);
  };
  MAIN.get() ? start() : MAIN.load().then(start);
}

function ExtraWatch() { EXTRA.use(); return null; } // memuat indeks contoh tambahan & render ulang saat siap

/**
 * Tombol speaker kecil. stopPropagation supaya klik tidak ikut membalik kartu. Nonaktif kalau tidak ada file & suara browser.
 * extra: teks ini salah satu dari 5 contoh kalimat tambahan.
 */
export function SpeakButton({ text, rate, label, className = "", extra = false }) {
  MAIN.use();
  const ok = useHasVoice() || hasAudioFile(text);
  return (
    <button
      type="button"
      className={"speak " + className}
      disabled={!ok}
      aria-label={label}
      title={label}
      onClick={e => { e.stopPropagation(); speak(text, rate, { extra }); }}
    >
      {extra && <ExtraWatch />}
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4V5z" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
        <path d="M18.5 5.5a9 9 0 0 1 0 13" />
      </svg>
    </button>
  );
}
