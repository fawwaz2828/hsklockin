// Tab "Ujian": mock test dari soal contoh HSK resmi (样卷) yang disimpan lokal di src/exam/.
// Data soal & kunci: src/exam/mock.json, dibuat oleh `python scripts/build-exam.py`.
// src/exam/ ada di .gitignore → soal resmi tidak ikut ke GitHub/Vercel, dan tab ini tersembunyi di sana.
import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "../lib/i18n.jsx";
import { getItem, setItem } from "../lib/storage.js";
import Icon from "./Icon.jsx";

// hanya HSK 1–4: file level 5–9 di src/exam tidak ikut dimuat
const FILES = import.meta.glob("../exam/**/HSK（{一,二,三,四}级）*.{mp3,m4a,wav,ogg,pdf}", { eager: true, query: "?url", import: "default" });
const MOCK = Object.values(import.meta.glob("../exam/mock.json", { eager: true, import: "default" }))[0];
const TESTS = (MOCK?.tests || []).filter(t => t.level <= 4);
const url = rel => FILES["../exam/" + rel];

/** true kalau ada soal lokal (tab Ujian ditampilkan). */
export const HAS_EXAM = TESTS.length > 0 || Object.keys(FILES).length > 0;

const STATE_KEY = id => "hsk-mock-" + id;      // jawaban & timer yang sedang berjalan
const HIST_KEY = "hsk-mock-history";           // { testId: [{ at, ok, total }] }

const TXT = {
  id: {
    intro: "Kerjakan seperti ujian asli: putar audio, isi lembar jawaban, lalu tekan Selesai untuk dinilai otomatis.",
    written: "Tulis", speaking: "Bicara", minutes: m => `${m} menit`, qs: n => `${n} soal`,
    start: "Mulai", resume: "Lanjutkan", restart: "Ulang dari awal", last: "Terakhir",
    back: "Daftar tes", finish: "Selesai & nilai", confirmFinish: n => `Masih ada ${n} soal kosong. Tetap selesai?`,
    answered: (a, n) => `${a}/${n} terjawab`, pause: "Jeda", play: "Lanjut", timeUp: "Waktu habis! Kamu masih bisa menyelesaikan, tapi di ujian asli lembar jawaban sudah ditarik.",
    audioNote: "Di ujian asli audio diputar sekali tanpa jeda.", paper: "Soal", key: "Kunci jawaban", openPdf: "Buka PDF di tab baru",
    sheet: "Lembar jawaban 答题卡", part: p => `Bagian ${p}`, typeHere: "Tulis jawaban…", essay: "Tulis karanganmu di sini (tidak dinilai otomatis)…",
    result: "Hasil", score: "Skor", auto: "dinilai otomatis", review: "Pembahasan", onlyWrong: "Hanya yang salah", all: "Semua",
    yours: "Jawabanmu", correct: "Kunci", empty: "(kosong)", selfCheck: "Bandingkan dengan jawaban acuan, lalu nilai sendiri:",
    right: "Benar", wrong: "Salah", notGraded: "Tidak dinilai (esai / bicara)", again: "Ulangi tes", pending: n => `${n} jawaban tulis belum kamu nilai`,
    rec: "Rekam", stop: "Stop", recNote: "Rekaman hanya tersimpan selama halaman ini terbuka.", noMic: "Mikrofon tidak bisa dipakai di browser ini.",
    q: n => `Soal ${n}`, speakIntro: "Putar audio, siapkan jawaban sesuai waktu di soal, lalu rekam jawabanmu untuk didengar ulang.",
    none: "Belum ada soal. Taruh paket 样卷 di src/exam/ lalu jalankan: python scripts/build-exam.py",
  },
  en: {
    intro: "Take it like the real exam: play the audio, fill in the answer sheet, then press Finish to get marked.",
    written: "Written", speaking: "Speaking", minutes: m => `${m} min`, qs: n => `${n} questions`,
    start: "Start", resume: "Resume", restart: "Start over", last: "Last",
    back: "All tests", finish: "Finish & mark", confirmFinish: n => `${n} questions are still empty. Finish anyway?`,
    answered: (a, n) => `${a}/${n} answered`, pause: "Pause", play: "Resume", timeUp: "Time's up! You can still finish, but in the real exam the sheet would be collected.",
    audioNote: "In the real exam the audio plays once without pauses.", paper: "Paper", key: "Answer key", openPdf: "Open PDF in a new tab",
    sheet: "Answer sheet 答题卡", part: p => `Part ${p}`, typeHere: "Type your answer…", essay: "Write your essay here (not marked automatically)…",
    result: "Result", score: "Score", auto: "auto-marked", review: "Review", onlyWrong: "Wrong only", all: "All",
    yours: "Your answer", correct: "Key", empty: "(blank)", selfCheck: "Compare with the reference answer, then mark it yourself:",
    right: "Right", wrong: "Wrong", notGraded: "Not marked (essay / speaking)", again: "Retake", pending: n => `${n} written answers still need your mark`,
    rec: "Record", stop: "Stop", recNote: "Recordings are kept only while this page is open.", noMic: "The microphone isn't available in this browser.",
    q: n => `Question ${n}`, speakIntro: "Play the audio, prepare within the time shown on the paper, then record your answer to listen back.",
    none: "No papers yet. Put the 样卷 pack in src/exam/ and run: python scripts/build-exam.py",
  },
};

const load = (k, d) => { try { return JSON.parse(getItem(k) || "null") ?? d; } catch { return d; } };
const norm = s => (s || "").replace(/[\s，。、！？,.!?；;：:“”"'（）()]/g, "");
const fmt = s => { const v = Math.max(0, Math.round(s)); return `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`; };

/** Durasi latihan (detik): jumlah waktu tiap bagian + waktu isi lembar jawaban setelah 听力. */
function limitOf(t) {
  if (t.kind === "speaking") return (t.minutes || 20) * 60;
  const sum = t.sections.reduce((n, s) => n + (s.minutes || 0), 0);
  const fill = t.level >= 7 ? 0 : t.level <= 2 ? 3 : 5;
  return (sum + fill) * 60 || (t.minutes || 60) * 60;
}

/** Nilai satu jawaban: true / false / null (belum dinilai) / undefined (tidak dinilai). */
function grade(q, a, self) {
  if (q.type === "open") return undefined;
  if (q.type === "text" && q.self) return self[q.n] ?? null;
  if (q.type === "text") return !!a && norm(a) === norm(q.ans);
  return a === q.ans;
}

export default function ExamView() {
  const { lang } = useLang();
  const T = TXT[lang] || TXT.id;
  const [active, setActive] = useState(null); // id tes yang sedang dikerjakan
  const [hist, setHist] = useState(() => load(HIST_KEY, {}));
  const test = TESTS.find(t => t.id === active);

  const record = (id, ok, total) => {
    const h = { ...hist, [id]: [...(hist[id] || []), { at: Date.now(), ok, total }].slice(-10) };
    setHist(h);
    setItem(HIST_KEY, JSON.stringify(h));
  };

  if (!TESTS.length) return <div className="empty">{T.none}</div>;
  if (test) {
    const close = () => setActive(null);
    return test.kind === "speaking"
      ? <SpeakingRun key={test.id} test={test} T={T} onClose={close} />
      : <WrittenRun key={test.id} test={test} T={T} onClose={close} onScore={(ok, n) => record(test.id, ok, n)} />;
  }

  const written = TESTS.filter(t => t.kind === "written");
  const speaking = TESTS.filter(t => t.kind === "speaking");
  return (
    <div className="mock-lobby">
      <p className="mock-intro">{T.intro}</p>
      {[[T.written, written], [T.speaking, speaking]].map(([label, list]) => list.length > 0 && (
        <div key={label}>
          <h3 className="mono mock-group">{label}</h3>
          <div className="mock-grid">
            {list.map(t => {
              const last = (hist[t.id] || []).slice(-1)[0];
              const going = load(STATE_KEY(t.id), null);
              const inProgress = going && !going.done;
              return (
                <div className="mock-card" key={t.id}>
                  <div className="mock-card-top">
                    <span className="mock-level">{t.title}</span>
                    {inProgress && <span className="mono mock-badge">{fmt(going.elapsed || 0)}</span>}
                  </div>
                  <div className="mock-meta mono">
                    {t.kind === "written" ? T.qs(t.questions.length) : T.qs(t.count)} · {T.minutes(Math.round(limitOf(t) / 60))}
                  </div>
                  <div className="mock-secs">
                    {t.sections.map(s => <span key={s.name}>{s.name}{s.minutes ? ` ${s.minutes}′` : ""}</span>)}
                  </div>
                  {last && <div className="mock-last mono">{T.last}: {last.ok}/{last.total} · {Math.round((last.ok / last.total) * 100)}%</div>}
                  <button className="btn solid" onClick={() => setActive(t.id)}>
                    {inProgress ? T.resume : T.start} <Icon name="arrowRight" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Timer mundur yang tersimpan (bisa refresh tanpa kehilangan waktu). */
function useClock(running, initial) {
  const [elapsed, setElapsed] = useState(initial);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(id);
  }, [running]);
  return [elapsed, setElapsed];
}

function Papers({ test, T, withKey }) {
  const pdf = url(test.pdf);
  return (
    <div className="mock-paper">
      <div className="mock-paper-links">
        <a className="chip" href={pdf} target="_blank" rel="noreferrer">{T.paper} <Icon name="arrowRight" /></a>
        {withKey && test.key && <a className="chip" href={url(test.key)} target="_blank" rel="noreferrer">{T.key} <Icon name="arrowRight" /></a>}
      </div>
      <iframe className="mock-pdf" src={pdf + "#view=FitH"} title={test.title} />
    </div>
  );
}

function AudioBar({ test, T }) {
  if (!test.audio.length) return null;
  return (
    <div className="mock-audio">
      {test.audio.map(a => (
        <div key={a}>
          {test.audio.length > 1 && <div className="mono mock-audio-label">{a.split("/").pop().replace(/\.[^.]+$/, "")}</div>}
          <audio src={url(a)} controls preload="metadata" />
        </div>
      ))}
      <div className="mock-note">{T.audioNote}</div>
    </div>
  );
}

function WrittenRun({ test, T, onClose, onScore }) {
  const saved = load(STATE_KEY(test.id), null);
  const [answers, setAnswers] = useState(saved?.answers || {});
  const [self, setSelf] = useState(saved?.self || {});
  const [done, setDone] = useState(!!saved?.done);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useClock(!done && !paused, saved?.elapsed || 0);
  const [onlyWrong, setOnlyWrong] = useState(true);
  const scored = useRef(!!saved?.scored);
  const limit = limitOf(test);
  const left = limit - elapsed;
  const qs = test.questions;

  useEffect(() => {
    setItem(STATE_KEY(test.id), JSON.stringify({ answers, self, done, elapsed, scored: scored.current }));
  }, [answers, self, done, elapsed, test.id]);

  const set = (n, v) => setAnswers(a => ({ ...a, [n]: v }));
  const filled = qs.filter(q => (answers[q.n] || "").toString().trim()).length;

  const finish = () => {
    const empty = qs.length - filled;
    if (empty > 0 && !window.confirm(T.confirmFinish(empty))) return;
    setDone(true);
    window.scrollTo({ top: 0 });
  };
  const restart = () => {
    setAnswers({}); setSelf({}); setDone(false); setElapsed(0); setPaused(false);
    scored.current = false;
  };

  // skor per bagian
  const result = useMemo(() => test.sections.map(s => {
    const list = qs.filter(q => q.n >= s.from && q.n <= s.to);
    const marks = list.map(q => grade(q, answers[q.n], self));
    const graded = marks.filter(m => m !== undefined);
    return { ...s, ok: marks.filter(m => m === true).length, total: graded.length, pending: marks.filter(m => m === null).length };
  }), [qs, answers, self, test.sections]);
  const ok = result.reduce((n, r) => n + r.ok, 0);
  const total = result.reduce((n, r) => n + r.total, 0);
  const pending = result.reduce((n, r) => n + r.pending, 0);

  // simpan ke riwayat sekali, setelah semua jawaban tulis dinilai
  useEffect(() => {
    if (done && pending === 0 && !scored.current && total > 0) {
      scored.current = true;
      onScore(ok, total);
      setItem(STATE_KEY(test.id), JSON.stringify({ answers, self, done, elapsed, scored: true }));
    }
  }, [done, pending, ok, total]); // eslint-disable-line react-hooks/exhaustive-deps

  const jump = n => document.getElementById(`mq-${test.id}-${n}`)?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <div className="mock-run">
      <div className="mock-bar">
        <button className="chip" onClick={onClose}><Icon name="arrowLeft" /> {T.back}</button>
        <span className="mock-title">{test.title}</span>
        {!done && <span className="mono mock-progress">{T.answered(filled, qs.length)}</span>}
        <span className={"mock-clock mono" + (left <= 0 ? " over" : left < 300 ? " low" : "")}>{left >= 0 ? fmt(left) : "+" + fmt(-left)}</span>
        {!done && <button className="chip" onClick={() => setPaused(p => !p)}>{paused ? T.play : T.pause}</button>}
        {!done && <button className="btn ok mock-finish" onClick={finish}><Icon name="check" /> {T.finish}</button>}
        {done && <button className="chip" onClick={restart}><Icon name="replay" /> {T.again}</button>}
      </div>
      {!done && left <= 0 && <div className="lis-warn">{T.timeUp}</div>}

      {done && (
        <div className="mock-result">
          <div className="mock-score">
            <span className="mono">{T.score}</span>
            <b>{ok}<small>/{total}</small></b>
            <span className="mock-pct">{total ? Math.round((ok / total) * 100) : 0}%</span>
          </div>
          <div className="mock-sec-scores">
            {result.map(r => (
              <div key={r.name} className="mock-sec-score">
                <span className="mono">{r.name}</span>
                <b>{r.total ? `${r.ok}/${r.total}` : "—"}</b>
                <i style={{ width: r.total ? (r.ok / r.total) * 100 + "%" : 0 }} />
              </div>
            ))}
          </div>
          {pending > 0 && <div className="lis-warn">{T.pending(pending)}</div>}
        </div>
      )}

      <div className="mock-layout">
        <Papers test={test} T={T} withKey={done} />
        <div className="mock-side">
          {!done && <AudioBar test={test} T={T} />}
          <div className="mock-nav">
            {test.sections.map(s => <button key={s.name} className="chip" onClick={() => jump(s.from)}>{s.name} {s.from}–{s.to}</button>)}
          </div>
          {done && (
            <div className="seg two mock-filter">
              <button className={onlyWrong ? "on" : ""} onClick={() => setOnlyWrong(true)}>{T.onlyWrong}</button>
              <button className={!onlyWrong ? "on" : ""} onClick={() => setOnlyWrong(false)}>{T.all}</button>
            </div>
          )}
          <h4 className="mono mock-sheet-title">{done ? T.review : T.sheet}</h4>
          {test.sections.map(s => {
            const list = qs.filter(q => q.n >= s.from && q.n <= s.to);
            const shown = done && onlyWrong ? list.filter(q => grade(q, answers[q.n], self) !== true) : list;
            if (!shown.length) return null;
            return (
              <section key={s.name} className="mock-sec">
                <h5 className="mock-sec-name">{s.name}</h5>
                {shown.map((q, i) => {
                  const prev = shown[i - 1];
                  const a = answers[q.n] || "";
                  const g = done ? grade(q, a, self) : undefined;
                  return (
                    <div key={q.n}>
                      {q.part && q.part !== prev?.part && <div className="mono mock-part">{T.part(q.part)}</div>}
                      <div id={`mq-${test.id}-${q.n}`} className={"mq" + (done ? (g === true ? " ok" : g === false ? " bad" : "") : "")}>
                        <span className="mq-n mono">{q.n}</span>
                        <div className="mq-body">
                          {(q.type === "choice" || q.type === "judge") && (
                            <div className="bubs">
                              {q.opts.map(o => (
                                <button key={o} disabled={done}
                                  className={"bub" + (a === o ? " on" : "") + (done && o === q.ans ? " key" : "")}
                                  onClick={() => set(q.n, a === o ? "" : o)}>{o}</button>
                              ))}
                            </div>
                          )}
                          {q.type === "text" && (
                            <input className="mq-input" value={a} disabled={done} placeholder={T.typeHere}
                              onChange={e => set(q.n, e.target.value)} />
                          )}
                          {q.type === "open" && (
                            <textarea className="mq-input mq-essay" value={a} disabled={done} placeholder={T.essay}
                              onChange={e => set(q.n, e.target.value)} />
                          )}
                          {done && q.type === "text" && (
                            <div className="mq-key">
                              <span className="mono">{T.correct}:</span> {q.ans}
                              {q.self && (
                                <div className="mq-self">
                                  <span>{T.selfCheck}</span>
                                  <button className={"chip" + (self[q.n] === true ? " on" : "")} onClick={() => setSelf(s => ({ ...s, [q.n]: true }))}><Icon name="check" /> {T.right}</button>
                                  <button className={"chip" + (self[q.n] === false ? " on" : "")} onClick={() => setSelf(s => ({ ...s, [q.n]: false }))}><Icon name="x" /> {T.wrong}</button>
                                </div>
                              )}
                            </div>
                          )}
                          {done && q.type === "open" && <div className="mq-key mono">{T.notGraded}</div>}
                          {done && (q.type === "choice" || q.type === "judge") && g === false && (
                            <div className="mq-key"><span className="mono">{T.yours}:</span> {a || T.empty} · <span className="mono">{T.correct}:</span> {q.ans}</div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </section>
            );
          })}
          {!done && <button className="btn solid mock-finish-bottom" onClick={finish}>{T.finish} <Icon name="arrowRight" /></button>}
        </div>
      </div>
    </div>
  );
}

function SpeakingRun({ test, T, onClose }) {
  const [running, setRunning] = useState(true);
  const [elapsed, setElapsed] = useClock(running, 0);
  const [clips, setClips] = useState({}); // nomor soal → [url]
  const [rec, setRec] = useState(null);    // { n, mr }
  const [micErr, setMicErr] = useState(false);
  const left = limitOf(test) - elapsed;

  useEffect(() => () => {
    rec?.mr.state === "recording" && rec.mr.stop();
    Object.values(clips).flat().forEach(u => URL.revokeObjectURL(u));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = async n => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks = [];
      mr.ondataavailable = e => chunks.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const u = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType }));
        setClips(c => ({ ...c, [n]: [...(c[n] || []), u] }));
        setRec(null);
      };
      mr.start();
      setRec({ n, mr });
    } catch {
      setMicErr(true);
    }
  };

  return (
    <div className="mock-run">
      <div className="mock-bar">
        <button className="chip" onClick={onClose}><Icon name="arrowLeft" /> {T.back}</button>
        <span className="mock-title">{test.title}</span>
        <span className={"mock-clock mono" + (left <= 0 ? " over" : left < 120 ? " low" : "")}>{left >= 0 ? fmt(left) : "+" + fmt(-left)}</span>
        <button className="chip" onClick={() => setRunning(r => !r)}>{running ? T.pause : T.play}</button>
        <button className="chip" onClick={() => setElapsed(0)}><Icon name="replay" /> {T.restart}</button>
      </div>
      <div className="mock-layout">
        <Papers test={test} T={T} />
        <div className="mock-side">
          <p className="mock-note">{T.speakIntro}</p>
          <AudioBar test={test} T={T} />
          {micErr && <div className="lis-warn">{T.noMic}</div>}
          <h4 className="mono mock-sheet-title">{T.rec}</h4>
          {Array.from({ length: test.count }, (_, i) => i + 1).map(n => (
            <div className="mq" key={n}>
              <span className="mq-n mono">{n}</span>
              <div className="mq-body">
                {rec?.n === n
                  ? <button className="btn ok" onClick={() => rec.mr.stop()}><span className="rec-dot" /> {T.stop}</button>
                  : <button className="btn" disabled={!!rec} onClick={() => start(n)}><span className="rec-dot idle" /> {T.rec}</button>}
                {(clips[n] || []).map(u => <audio key={u} src={u} controls />)}
              </div>
            </div>
          ))}
          <div className="mock-note">{T.recNote}</div>
        </div>
      </div>
    </div>
  );
}
