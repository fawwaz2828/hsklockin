import { createContext, useContext, useEffect, useState } from "react";
import { getItem, setItem } from "./storage.js";

const DICT = {
  id: {
    tagline: "Flashcard HSK 1–4",
    statement: ["Belajar HSK 1–4,", "satu kartu demi satu kartu"],
    desc: n =>
      `${n} kosakata HSK 1–4 (versi 2.0 & 3.0) per lesson, lengkap dengan pinyin, arti, audio & contoh kalimat. Progres tersimpan otomatis.`,
    features: [
      ["cards", "Flashcard", "kartu hanzi, pinyin & arti, lengkap dengan urutan goresan"],
      ["review", "Ulang", "spaced repetition: kata yang mulai lupa muncul lagi tepat waktu"],
      ["quiz", "Kuis", "pilihan ganda dari hanzi, arti, pinyin, atau audio"],
      ["headphones", "Menyimak", "soal 听力 gaya ujian HSK, dialog dibacakan"],
      ["openBook", "Membaca", "soal 阅读 HSK; blok hanzi untuk melihat pinyin & artinya"],
      ["similar", "Mirip", "hanzi yang bentuknya mirip & kata yang artinya mirip, plus bedanya"],
      ["order", "Susun", "susun potongan kata jadi kalimat, semua pola tata bahasa HSK 1–4"],
      ["list", "Daftar kata", "cari kata lewat hanzi, pinyin, atau arti"],
    ],
    start: "Mulai belajar", mockTest: "Mock test HSK",
    beijing: "Waktu Beijing",
    lessonsWords: (l, w) => `${l} lesson · ${w} kata`,
    home: "Beranda",
    pickLesson: "Ubah versi, level & lesson",
    menu: "Menu", closeMenu: "Tutup menu",
    toTop: "Kembali ke atas",
    hideFilter: "Sembunyikan filter", showFilter: "Tampilkan filter",
    views: { cards: "Flashcard", review: "Ulang", quiz: "Kuis", listen: "Menyimak", read: "Membaca", similar: "Mirip", order: "Susun", exam: "Ujian", list: "Daftar kata" },
    soloTitle: { listen: "Menyimak", read: "Membaca", similar: "Hanzi & kata mirip", order: "Susun kalimat", exam: "Mock test HSK" },
    soloSub: { similar: "形近字 huruf yang bentuknya mirip & 近义词 kata yang artinya mirip, HSK 1–4 · pelajari bedanya, lalu latihan", listen: "Soal dengar gaya ujian HSK 1–4 · pilih level & bagian di bawah", read: "Latihan 阅读 HSK 1–4 (HSK 4: 选词填空 · 阅读理解 · 选句填空) · blok hanzi untuk melihat pinyin & artinya", order: "Semua pola tata bahasa HSK 1–4 · pilih pola di bawah", exam: "Soal contoh HSK resmi · kerjakan, lalu dinilai otomatis (hanya di laptop ini)" },
    exam: { none: "Belum ada soal. Taruh file MP3 & PDF di src/exam/<nama soal>/.", noAudio: "Soal ini belum punya file audio.", openPdf: "Buka PDF", private: "pribadi · tidak di-push" },
    gloss: {
      title: "Pinyin & arti", listen: "Dengarkan", close: "Tutup",
      tip: "Blok hanzi mana pun untuk melihat pinyin & artinya",
      noMeaning: "di luar kosakata HSK 1–4", source: "Arti dari kosakata HSK 1–4 · pinyin otomatis",
    },
    sim: {
      hanzi: "Hanzi mirip", kata: "Kata mirip", learn: "Pelajari", practice: "Latihan", upTo: n => `Sampai HSK ${n}`,
      tip: "Cara membedakan:", diff: "Bedanya:", search: "Cari hanzi / kata…", count: n => `${n} kelompok`,
      hint: "Klik hanzi atau kata untuk mendengar; blok teks mana pun untuk pinyin & arti",
      pickHanzi: "pilih hanzi yang benar", pickWord: "pilih kata yang tepat", mastered: (k, n) => `${k} / ${n} dikuasai`,
      also: w => `Di kalimat ini beberapa kata sama-sama benar: ${w}.`,
    },
    read: {
      pinyin: "Pinyin", translation: "Terjemahan", listen: "Bacakan", part: "Bagian", allParts: "Semua bagian",
      mastered: (k, n) => `${k} / ${n} dikuasai`, session: (k, n) => `sesi ini ${k}/${n}`,
      note: "Soal latihan buatan sendiri mengikuti format HSK (bukan soal ujian asli); semua kata ada di kosakata HSK 1–4. Pinyin dibuat otomatis, jadi sesekali bisa keliru untuk huruf yang punya beberapa bacaan.",
    },
    lis: {
      parts: ["Bagian 1 · 判断对错", "Bagian 2 · Dialog pendek", "Bagian 3 · Dialog panjang & bacaan"],
      task: [
        "Dengarkan, lalu tentukan apakah kalimat ★ sesuai dengan yang kamu dengar.",
        "Dengarkan dialog dan pertanyaannya, lalu pilih jawaban yang tepat.",
        "Dengarkan dialog/bacaan dan pertanyaannya, lalu pilih jawaban yang tepat.",
      ],
      allParts: n => `Semua bagian (${n} soal)`, slow: "Pelan", showQ: "Tampilkan teks pertanyaan",
      play: "putar audio", replay: "Putar lagi", playing: "Sedang diputar…", press: "Tekan untuk memutar audio",
      played: n => `Sudah diputar ${n}×`, qHidden: "(pertanyaan dibacakan di audio)",
      right: "Semua benar!", wrong: "Ada yang belum tepat.", script: "Teks audio",
      mastered: (k, n) => `${k} / ${n} dikuasai`, session: (k, n) => `sesi ini ${k}/${n}`,
      note: "Soal latihan buatan sendiri dengan gaya HSK (bukan soal ujian asli); audio memakai suara Mandarin bawaan browser (Edge punya suara pria & wanita paling natural).",
    },
    ord: {
      task: "Susun potongan berikut menjadi kalimat yang benar.",
      allTopics: n => `Semua pola (${n} soal)`, hint: "Tampilkan arti",
      placeholder: "Klik potongan di bawah sesuai urutan…", yourAnswer: "Jawabanmu",
      check: "Cek", clear: "Hapus", skip: "Lewati",
      right: "Benar!", wrong: "Belum tepat. Urutan yang benar:",
      altNote: "Kalau urutanmu juga masuk akal secara tata bahasa,", acceptMine: "hitung sebagai benar",
      mastered: (k, n) => `${k} / ${n} dikuasai`, session: (k, n) => `sesi ini ${k}/${n}`,
      keyPick: "pilih potongan", keyUndo: "batalkan", keyCheck: "cek / lanjut",
    },
    srs: {
      again: "Lupa", hard: "Sulit", good: "Ingat", easy: "Mudah", show: "Tampilkan jawaban",
      left: "perlu diulang", done: "selesai sesi ini", tomorrow: "jatuh tempo besok", total: m => `kata terjadwal · ${m} sudah mantap`,
      addNew: n => `${n} kata baru`, addNewHint: "Tambahkan kata yang belum pernah dipelajari dari lesson yang dipilih",
      newTag: "Baru", keyFlip: "lihat jawaban", keyRate: "nilai (Lupa → Mudah)",
      reset: "Reset jadwal", resetHint: "Hapus jadwal Ulang supaya mulai dari awal (status hafal di Flashcard tidak berubah)",
      resetAsk: "Reset jadwal:", resetSel: n => `Lesson dipilih (${n} kata)`, resetAll: n => `Semua (${n} kata)`, cancel: "Batal",
      emptyDone: "Semua kata hari ini sudah diulang", emptyNone: "Belum ada kata yang dijadwalkan.",
      emptyHint: n => `Tambah ${n} kata baru dari lesson yang dipilih, atau tandai kata di Flashcard.`,
      allIn: "Semua kata di lesson yang dipilih sudah masuk jadwal.",
      explain: "Kata yang kamu ingat muncul lagi makin jarang (1 hr → 3 hr → 1 mgg → …); yang lupa diulang hari ini juga.",
    },
    allLessons: "Semua lesson",
    numbers: "Angka",
    wordsSub: (n, sub) => `${n} kosakata · ${sub}`,
    wordsAll: (n, l) => `${n} kosakata dari ${l} lesson`,
    level: "Level", version: "Versi", lesson: "Lesson", all: "Semua",
    front: { hz: "Depan: Hanzi", hzpy: "Depan: Hanzi + Pinyin", id: "Depan: Arti" },
    font: { label: "Font hanzi", serif: "Serif · 宋体", sans: "Sans · 黑体", kai: "Kuas · 楷体", system: "Bawaan perangkat" },
    shuffle: "Acak", shuffled: "Diacak", onlyU: "Hanya yang belum hafal",
    reset: "Reset progres", resetLesson: "Reset lesson ini? Klik lagi", resetAll: "Reset semua lesson? Klik lagi",
    known: (k, n) => `${k} / ${n} hafal`,
    statusK: "Hafal", statusU: "Belum hafal",
    hintMeaning: "Klik / ↑ ↓ untuk lihat arti", hintHanzi: "Klik / ↑ ↓ untuk lihat hanzi",
    prev: "Sebelumnya", next: "Berikutnya", markU: "Belum hafal", markK: "Sudah hafal",
    keys: ["balik kartu", "pindah", "belum hafal", "sudah hafal", "dengar", "putar goresan"],
    moreEx: "5 contoh kalimat lainnya", loading: "Memuat…", noMoreEx: "Belum ada contoh tambahan untuk kata ini.",
    listen: "Dengarkan pengucapan", listenEx: "Dengarkan contoh kalimat", autoSay: "Suara otomatis",
    searchPh: v => `Cari di semua kosakata HSK 1–4${v ? " (" + v + ")" : ""} — hanzi, pinyin, atau arti…`, searchCount: n => `${n} kata`,
    searchNone: q => `Tidak ada kata yang cocok dengan “${q}”.`,
    noVoice: "Browser ini tidak punya suara Mandarin (zh-CN). Coba Edge/Chrome atau pasang bahasa Mandarin di pengaturan Windows.", space: "Spasi",
    strokes: { title: "笔顺 · Urutan goresan", play: "Putar", practice: "Latih menulis", toggle: "笔顺 Goresan",
      replayOne: "Klik untuk memutar karakter ini", count: n => `${n} goresan`,
      hidden: "Balik kartu untuk melihat cara menulisnya.", quizHint: "Tulis goresan sesuai urutan dengan mouse/jari. Salah 2× → muncul petunjuk.",
      error: "Data goresan tidak bisa dimuat (butuh internet)." },
    acct: {
      signIn: "Masuk", signInTip: "Masuk dengan Google supaya progres tersinkron di semua perangkat", signOut: "Keluar",
      status: { syncing: "Menyinkronkan…", synced: "Progres tersinkron", offline: "Offline — disinkron saat online lagi", error: "Gagal sinkron, dicoba lagi nanti", out: "", loading: "", off: "" },
    },
    stats: {
      streak: () => "hari beruntun", week: "kata dihafal minggu ini", total: "total kata hafal",
      activity: "Aktivitas minggu ini", dayNames: ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"],
      todayDone: "Hari ini sudah belajar", keepIt: "Belajar sebentar hari ini supaya streak tidak putus.",
    },
    keysNote: "Shortcut aktif saat kartu terlihat di layar",
    empty: ["Semua kata di pilihan ini sudah ditandai hafal.", "Matikan filter “Hanya yang belum hafal” atau reset progres."],
    quizTypes: { hz2id: "Hanzi → Arti", id2hz: "Arti → Hanzi", py2hz: "Pinyin → Hanzi", au2hz: "Dengar → Hanzi", au2py: "Dengar → Pinyin", au2id: "Dengar → Arti" },
    listenAgain: "putar ulang", listenSlow: "Pelan", listenHz: "Dengarkan, lalu pilih hanzi yang diucapkan", listenPy: "Dengarkan, lalu pilih pinyin + nada yang tepat", listenId: "Dengarkan, lalu pilih artinya",
    keyAnswer: "jawab", keyNext: "soal berikutnya",
    correct: (r, t) => `Benar ${r} / ${t}`,
    nextQ: "Soal berikutnya",
    noWords: "Tidak ada kata untuk kuis.",
    combine: "Gabung lesson", combineHint: n => `${n} lesson dipilih · bisa dari HSK 1–4, klik untuk tambah/hapus`,
    lessonCount: n => `${n} lesson`,
  },
  en: {
    tagline: "HSK 1–4 flashcards",
    statement: ["Learn HSK 1–4,", "one card at a time"],
    desc: n =>
      `${n} HSK 1–4 words (2.0 & 3.0 syllabus) by lesson, with pinyin, meaning, audio & example sentences. Progress saves automatically.`,
    features: [
      ["cards", "Flashcards", "hanzi, pinyin & meaning, with stroke order"],
      ["review", "Review", "spaced repetition brings back words just as you start to forget them"],
      ["quiz", "Quiz", "multiple choice from hanzi, meaning, pinyin or audio"],
      ["headphones", "Listening", "HSK-style 听力 questions with spoken dialogues"],
      ["openBook", "Reading", "HSK 阅读 questions; select any hanzi for its pinyin & meaning"],
      ["similar", "Look-alikes", "characters that look alike & words with similar meanings, and how they differ"],
      ["order", "Word order", "build sentences from word chunks, every HSK 1–4 grammar pattern"],
      ["list", "Word list", "search by hanzi, pinyin or meaning"],
    ],
    start: "Start learning", mockTest: "HSK mock test",
    beijing: "Beijing time",
    lessonsWords: (l, w) => `${l} lessons · ${w} words`,
    home: "Home",
    pickLesson: "Change version, level & lesson",
    menu: "Menu", closeMenu: "Close menu",
    toTop: "Back to top",
    hideFilter: "Hide filters", showFilter: "Show filters",
    views: { cards: "Flashcards", review: "Review", quiz: "Quiz", listen: "Listening", read: "Reading", similar: "Look-alikes", order: "Word order", exam: "Exam", list: "Word list" },
    soloTitle: { listen: "Listening", read: "Reading", similar: "Look-alike hanzi & near-synonyms", order: "Word order", exam: "HSK mock test" },
    soloSub: { similar: "形近字 characters that look alike & 近义词 words with similar meanings, HSK 1–4 · learn the difference, then practise", listen: "HSK-style listening for HSK 1–4 · choose a level & part below", read: "HSK 1–4 阅读 practice (HSK 4: 选词填空 · 阅读理解 · 选句填空) · select any hanzi to see its pinyin & meaning", order: "Every HSK 1–4 grammar pattern · choose a pattern below", exam: "Official HSK sample papers · take them and get auto-marked (this laptop only)" },
    exam: { none: "No papers yet. Put MP3 & PDF files in src/exam/<paper name>/.", noAudio: "This paper has no audio file yet.", openPdf: "Open PDF", private: "private · not pushed" },
    gloss: {
      title: "Pinyin & meaning", listen: "Listen", close: "Close",
      tip: "Select any hanzi to see its pinyin & meaning",
      noMeaning: "not in the HSK 1–4 word list", source: "Meanings from the HSK 1–4 word list · automatic pinyin",
    },
    sim: {
      hanzi: "Look-alike hanzi", kata: "Near-synonyms", learn: "Learn", practice: "Practice", upTo: n => `Up to HSK ${n}`,
      tip: "How to tell them apart:", diff: "The difference:", search: "Search hanzi / word…", count: n => `${n} groups`,
      hint: "Click a hanzi or word to hear it; select any text for pinyin & meaning",
      pickHanzi: "pick the right hanzi", pickWord: "pick the right word", mastered: (k, n) => `${k} / ${n} mastered`,
      also: w => `More than one word works in this sentence: ${w}.`,
    },
    read: {
      pinyin: "Pinyin", translation: "Translation", listen: "Read aloud", part: "Part", allParts: "All parts",
      mastered: (k, n) => `${k} / ${n} mastered`, session: (k, n) => `this session ${k}/${n}`,
      note: "Original practice items in the HSK format (not real exam questions); every word is in the HSK 1–4 word list. Pinyin is generated automatically, so characters with several readings may occasionally be wrong.",
    },
    lis: {
      parts: ["Part 1 · 判断对错", "Part 2 · Short dialogues", "Part 3 · Long dialogues & passages"],
      task: [
        "Listen, then decide whether the ★ sentence matches what you heard.",
        "Listen to the dialogue and the question, then pick the right answer.",
        "Listen to the dialogue/passage and the questions, then pick the right answers.",
      ],
      allParts: n => `All parts (${n} items)`, slow: "Slow", showQ: "Show question text",
      play: "play audio", replay: "Play again", playing: "Playing…", press: "Press to play the audio",
      played: n => `Played ${n}×`, qHidden: "(the question is read in the audio)",
      right: "All correct!", wrong: "Not all correct.", script: "Transcript",
      mastered: (k, n) => `${k} / ${n} mastered`, session: (k, n) => `this session ${k}/${n}`,
      note: "Original HSK-style practice items (not real exam questions); audio uses the browser's Mandarin voice (Edge has the most natural male & female voices).",
    },
    ord: {
      task: "Put the pieces in order to make a correct sentence.",
      allTopics: n => `All patterns (${n} questions)`, hint: "Show meaning",
      placeholder: "Click the pieces below in order…", yourAnswer: "Your answer",
      check: "Check", clear: "Clear", skip: "Skip",
      right: "Correct!", wrong: "Not quite. The correct order:",
      altNote: "If your order is also grammatically fine,", acceptMine: "count it as correct",
      mastered: (k, n) => `${k} / ${n} mastered`, session: (k, n) => `this session ${k}/${n}`,
      keyPick: "pick a piece", keyUndo: "undo", keyCheck: "check / next",
    },
    srs: {
      again: "Again", hard: "Hard", good: "Good", easy: "Easy", show: "Show answer",
      left: "due now", done: "done this session", tomorrow: "due tomorrow", total: m => `words scheduled · ${m} mature`,
      addNew: n => `${n} new words`, addNewHint: "Add words you haven't studied yet from the selected lessons",
      newTag: "New", keyFlip: "show answer", keyRate: "rate (Again → Easy)",
      reset: "Reset schedule", resetHint: "Clear the review schedule to start over (learned status in Flashcards stays)",
      resetAsk: "Reset schedule:", resetSel: n => `Selected lessons (${n} words)`, resetAll: n => `All (${n} words)`, cancel: "Cancel",
      emptyDone: "All of today's reviews are done", emptyNone: "No words scheduled yet.",
      emptyHint: n => `Add ${n} new words from the selected lessons, or mark words in Flashcards.`,
      allIn: "Every word in the selected lessons is already scheduled.",
      explain: "Words you remember come back less and less often (1d → 3d → 1w → …); ones you forget come back today.",
    },
    allLessons: "All lessons",
    numbers: "Numbers",
    wordsSub: (n, sub) => `${n} words · ${sub}`,
    wordsAll: (n, l) => `${n} words from ${l} lessons`,
    level: "Level", version: "Version", lesson: "Lesson", all: "All",
    front: { hz: "Front: Hanzi", hzpy: "Front: Hanzi + Pinyin", id: "Front: Meaning" },
    font: { label: "Hanzi font", serif: "Serif · 宋体", sans: "Sans · 黑体", kai: "Brush · 楷体", system: "Device default" },
    shuffle: "Shuffle", shuffled: "Shuffled", onlyU: "Not learned only",
    reset: "Reset progress", resetLesson: "Reset this lesson? Click again", resetAll: "Reset all lessons? Click again",
    known: (k, n) => `${k} / ${n} learned`,
    statusK: "Learned", statusU: "Not yet",
    hintMeaning: "Click / ↑ ↓ to see the meaning", hintHanzi: "Click / ↑ ↓ to see the hanzi",
    prev: "Previous", next: "Next", markU: "Not yet", markK: "Learned",
    keys: ["flip card", "move", "not yet", "learned", "listen", "replay strokes"],
    moreEx: "5 more example sentences", loading: "Loading…", noMoreEx: "No extra examples for this word yet.",
    listen: "Listen to pronunciation", listenEx: "Listen to the example", autoSay: "Auto audio",
    searchPh: v => `Search all HSK 1–4 words${v ? " (" + v + ")" : ""} — hanzi, pinyin or meaning…`, searchCount: n => `${n} word${n === 1 ? "" : "s"}`,
    searchNone: q => `No words match “${q}”.`,
    noVoice: "This browser has no Mandarin (zh-CN) voice. Try Edge/Chrome or install Chinese in your Windows language settings.", space: "Space",
    strokes: { title: "笔顺 · Stroke order", play: "Play", practice: "Practice", toggle: "笔顺 Strokes",
      replayOne: "Click to replay this character", count: n => `${n} stroke${n === 1 ? "" : "s"}`,
      hidden: "Flip the card to see how to write it.", quizHint: "Draw each stroke in order with your mouse/finger. 2 misses → a hint appears.",
      error: "Couldn't load stroke data (needs internet)." },
    acct: {
      signIn: "Sign in", signInTip: "Sign in with Google to sync progress across devices", signOut: "Sign out",
      status: { syncing: "Syncing…", synced: "Progress synced", offline: "Offline — will sync when back online", error: "Sync failed, will retry", out: "", loading: "", off: "" },
    },
    stats: {
      streak: () => "day streak", week: "words learned this week", total: "words learned in total",
      activity: "This week's activity", dayNames: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      todayDone: "Studied today", keepIt: "Study a little today to keep your streak alive.",
    },
    keysNote: "Shortcuts work while the card is on screen",
    empty: ["Every word in this selection is marked as learned.", "Turn off “Not learned only” or reset your progress."],
    quizTypes: { hz2id: "Hanzi → Meaning", id2hz: "Meaning → Hanzi", py2hz: "Pinyin → Hanzi", au2hz: "Listen → Hanzi", au2py: "Listen → Pinyin", au2id: "Listen → Meaning" },
    listenAgain: "replay", listenSlow: "Slow", listenHz: "Listen, then pick the hanzi you heard", listenPy: "Listen, then pick the right pinyin + tones", listenId: "Listen, then pick the meaning",
    keyAnswer: "answer", keyNext: "next question",
    correct: (r, t) => `Correct ${r} / ${t}`,
    nextQ: "Next question",
    noWords: "No words available for the quiz.",
    combine: "Combine lessons", combineHint: n => `${n} lesson${n === 1 ? "" : "s"} selected · across HSK 1–4, click to add/remove`,
    lessonCount: n => `${n} lessons`,
  },
};

/** Arti kata sesuai bahasa (cadangan: arti Indonesia kalau arti Inggris kosong). */
export const meaning = (w, lang) => (lang === "en" && w.en ? w.en : w.id);

const LangContext = createContext({ lang: "id", t: DICT.id, setLang: () => {} });

function initialLang() {
  const saved = getItem("hsk-lang");
  if (saved === "id" || saved === "en") return saved;
  return (navigator.language || "id").toLowerCase().startsWith("id") ? "id" : "en";
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(initialLang);
  useEffect(() => {
    setItem("hsk-lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);
  return <LangContext.Provider value={{ lang, t: DICT[lang], setLang }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

export function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-switch" role="group" aria-label="Language">
      {["id", "en"].map(l => (
        <button key={l} className={lang === l ? "on" : ""} onClick={() => setLang(l)} aria-pressed={lang === l}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
