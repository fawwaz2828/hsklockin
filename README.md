# HSK Lock-in

Flashcard, kuis, dan daftar kosakata HSK 1–4 (versi 2.0 & 3.0) — 3.083 kata dengan hanzi, pinyin, arti, dan contoh kalimat. Tampilan bisa Bahasa Indonesia atau Inggris.

## Menjalankan

```bash
npm install
npm run dev      # http://127.0.0.1:5180
npm run build    # hasil statis di dist/
```

## Fitur

- **Flashcard** — balik kartu, tandai hafal / belum hafal, acak, filter "belum hafal", pilihan sisi depan (hanzi, hanzi + pinyin, arti), font hanzi serif atau standar.
- **Kuis** — pilihan ganda: hanzi → arti, arti → hanzi, pinyin → hanzi. Jawaban salah otomatis ditandai "belum hafal".
- **Daftar kata** — semua kata per lesson beserta catatan dan contoh kalimat.
- **Gabung lesson** — centang "Gabung lesson" untuk menggabungkan beberapa lesson, bisa lintas HSK 1–4 (dalam satu versi), untuk flashcard, kuis, dan daftar kata.
- **Contoh kalimat** — setiap kata punya 1 contoh kalimat di kartu, plus 10 contoh kalimat tambahan per hanzi (hanzi, pinyin, arti ID/EN) yang bisa dibuka di flashcard dan daftar kata; dimuat per level dari `public/examples/`.
- **Audio** — pengucapan kata, contoh kalimat di kartu, dan semua soal Menyimak memakai file MP3 edge-tts (`public/audio/`), dibuat sekali lewat script lalu di-commit. Pilihan suara 女 cewek (Xiaoxiao) / 男 cowok (Yunxi) di bilah atas (default cewek); dialog Menyimak memakai suara per peran + narator (Yunyang). 10 contoh kalimat tambahan dan kalimat Susun memakai text-to-speech browser (zh-CN). Opsi "Suara otomatis" di flashcard, mode kuis dengar (audio → hanzi / pinyin / arti) dengan putar ulang & pelan (0.75×).
- **ID / EN** — antarmuka, arti, contoh kalimat, dan catatan tersedia dalam dua bahasa.
- Progres disimpan di `localStorage` browser.

Shortcut di flashcard: `↑` `↓` balik kartu · `←` `→` pindah · `N` belum hafal · `M` sudah hafal · `L` / `Spasi` dengar pengucapan.

## Struktur

| Path | Isi |
|---|---|
| `src/data/lessons.js` | data kosakata (Indonesia) |
| `src/data/en.js` | terjemahan Inggris (arti HSK 1–3, contoh kalimat, catatan, judul lesson) |
| `src/lib/i18n.jsx` | teks antarmuka ID/EN |
| `src/lib/storage.js` | localStorage + migrasi progres lama |
| `src/lib/motion.js` | animasi GSAP + smooth scroll Lenis |
| `public/examples/hsk{1-4}.json` | 5 contoh kalimat per hanzi: `[hanzi, pinyin, id, en]` (dibuat AI, pinyin otomatis) |
| `scripts/build-examples.mjs` | gabungkan hasil contoh kalimat + buat pinyin (butuh `pinyin-pro`) |
| `public/audio/{xiaoxiao,yunxi,yunyang}/{hash}.mp3` | audio edge-tts; nama file = hash teks yang diucapkan (`src/lib/audioKey.js`) |
| `public/audio/index.json` | daftar file yang tersedia, dimuat app saat audio pertama kali dibutuhkan |
| `scripts/generate_audio.py` + `scripts/audio-texts.mjs` | generate audio (lihat bagian Audio di bawah) |
| `scripts/audio-manifest.json` | catatan hash → teks & kecepatan, untuk generate incremental |
| `src/components/` | `Home`, `Study`, `CardView`, `QuizView`, `ListView`, `LessonBar` |

Dibuat dengan React 18, Vite, GSAP, dan Lenis.

## Login & sinkron progres (opsional)

Tanpa konfigurasi, progres hanya disimpan di browser. Dengan Supabase, pengguna bisa **Masuk dengan Google** dan progresnya (hafalan, jadwal Ulang, statistik, hasil Menyimak/Susun) tersinkron otomatis antar perangkat.

1. Buat project gratis di supabase.com, jalankan `supabase/schema.sql` di SQL Editor.
2. Authentication → Providers → Google: aktifkan (butuh OAuth Client ID & Secret dari Google Cloud Console).
3. Authentication → URL Configuration: masukkan alamat app (mis. `http://127.0.0.1:5173/` dan alamat hosting) di *Redirect URLs*.
4. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di `.env` (dan di pengaturan env hosting), lalu build ulang.

## Audio (edge-tts)

Audio dibuat **manual** di laptop lalu di-commit; tidak ada generate saat build Vercel.

```bash
pip install -r requirements.txt     # edge-tts (butuh Python 3 + Node.js)
npm run audio:generate              # semua: kata + contoh kalimat (2 suara) + dialog Menyimak
python scripts/generate_audio.py --level 1          # hanya HSK 1
python scripts/generate_audio.py --voice cewek      # cewek | cowok | narator
python scripts/generate_audio.py --force            # buat ulang semuanya
python scripts/generate_audio.py --prune            # hapus file yang tidak dipakai lagi
npm run audio:report                                # hanya tulis audio-report.md
```

- Teks dibaca langsung dari `src/data/lessons.js` dan `src/data/listening/`. File yang sudah ada di-skip; teks yang berubah otomatis dibuat ulang (nama file = hash teks).
- **Pelafalan:** kalau sebuah kata salah dibaca (多音字 / kata 1 karakter), tambahkan field `ttsText` pada kata itu di `lessons.js` — kata/frasa yang memaksa bacaan yang benar, misalnya `ttsText: "种树"` untuk 种 zhòng. Setiap generate menulis `audio-report.md` berisi kata yang perlu dicek.
- Ukuran: ±115 MB untuk kata + contoh kalimat (2 suara) + dialog Menyimak.
- edge-tts memakai layanan Read Aloud Microsoft Edge (tidak resmi).
