// Tab "Mirip": 形近字 (hanzi yang bentuknya mirip) & 近义词 (kata yang artinya mirip) HSK 1–4.
// Mode Pelajari: kartu per kelompok + tips membedakan. Mode Latihan: pilih hanzi/kata yang benar.
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HANZI, KATA } from "../data/mirip.js";
import HzFontSelect from "./HzFontSelect.jsx";
import { lookup } from "../lib/gloss.js";
import { useLang } from "../lib/i18n.jsx";
import { speak } from "../lib/speech.jsx";
import { getItem, setItem } from "../lib/storage.js";
import { logActivity } from "../lib/stats.js";
import { SYNC_EVENT } from "../lib/cloud.js";
import { shuffled } from "../lib/order.js";
import Icon from "./Icon.jsx";

const KEY = "hsk-mirip"; // { soalId: 1 (benar terakhir kali) | 0 }
const load = () => { try { return JSON.parse(getItem(KEY) || "{}") || {}; } catch { return {}; } };
const LETTERS = ["A", "B", "C", "D", "E"];

/** Indeks jawaban benar sebuah contoh: angka, atau array kalau lebih dari satu kata cocok. */
const answers = e => [].concat(e.a);

/** Soal latihan dari kelompok: hanzi → kata contoh dengan satu huruf dikosongkan; kata → kalimat isian. */
function buildQs(kind, groups) {
  if (kind === "hanzi") return groups.flatMap(g => g.chars.map((c, i) => ({
    id: `${g.id}-${i}`, g, kind, word: c.w, blank: c.c, labels: shuffled(g.chars.map(x => x.c)), answer: c.c, ok: [c.c],
  })));
  return groups.flatMap(g => g.ex.map((e, i) => ({
    id: `${g.id}-${i}`, g, kind, s: e.s, tr: e.tr, labels: g.words, answer: g.words[answers(e)[0]], ok: answers(e).map(k => g.words[k]),
  })));
}
const makeDeck = (qs, res) => [...shuffled(qs.filter(q => res[q.id] !== 1)), ...shuffled(qs.filter(q => res[q.id] === 1))];

/** Kalimat dengan `__`; setelah dijawab tempat kosong berisi jawaban benar. */
function Blank({ s, fill }) {
  return s.split("\n").map((line, li) => (
    <div key={li}>
      {line.split("__").map((part, i, arr) => (
        <span key={i}>{part}{i < arr.length - 1 && <span className={"read-blank" + (fill ? " ok" : "")}>{fill || "　　"}</span>}</span>
      ))}
    </div>
  ));
}

function WordInfo({ h }) {
  const { lang } = useLang();
  const e = lookup(h);
  return (
    <button className="sim-word" onClick={() => speak(h)} title={e ? e.p : h}>
      <span className="sim-word-h">{h}</span>
      {e && <span className="sim-word-p">{e.p}</span>}
      {e && <span className="sim-word-m">{lang === "en" ? e.en : e.id}</span>}
    </button>
  );
}

function HanziCard({ g }) {
  const { t, lang } = useLang();
  const tr = x => (lang === "en" ? x[1] : x[0]);
  return (
    <article className="sim-card" data-gloss>
      <div className="sim-chars">
        {g.chars.map(c => (
          <div className="sim-char" key={c.c}>
            <button className="sim-big" onClick={() => speak(c.c)} aria-label={c.p}>{c.c}</button>
            <div className="sim-py">{c.p}</div>
            <div className="sim-mean">{lang === "en" ? c.en : c.id}</div>
            <WordInfo h={c.w} />
          </div>
        ))}
      </div>
      <p className="sim-tip"><b>{t.sim.tip}</b> {tr(g.tip)}</p>
    </article>
  );
}

function KataCard({ g }) {
  const { t, lang } = useLang();
  const tr = x => (lang === "en" ? x[1] : x[0]);
  return (
    <article className="sim-card" data-gloss>
      <div className="sim-words">{g.words.map(w => <WordInfo key={w} h={w} />)}</div>
      <p className="sim-tip"><b>{t.sim.diff}</b> {tr(g.note)}</p>
      <ul className="sim-ex">
        {g.ex.map((e, i) => (
          <li key={i}>
            <span className="sim-ex-zh"><Blank s={e.s} fill={answers(e).map(k => g.words[k]).join(" / ")} /></span>
            <span className="sim-ex-tr">{tr(e.tr)}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

function Practice({ kind, groups }) {
  const { t, lang } = useLang();
  const tr = x => (lang === "en" ? x[1] : x[0]);
  const [res, setRes] = useState(load);
  useEffect(() => { const on = () => setRes(load()); window.addEventListener(SYNC_EVENT, on); return () => window.removeEventListener(SYNC_EVENT, on); }, []);
  useEffect(() => {
    const s = JSON.stringify(res);
    if (s !== (getItem(KEY) || "{}")) logActivity();
    setItem(KEY, s);
  }, [res]);
  const qs = useMemo(() => buildQs(kind, groups), [kind, groups]);
  const [deck, setDeck] = useState(() => makeDeck(qs, res));
  const [pos, setPos] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState({ ok: 0, n: 0 });
  useEffect(() => { setDeck(makeDeck(qs, load())); setPos(0); setPick(null); }, [qs]);

  const q = deck[pos];
  const answered = pick !== null;
  const choose = k => {
    if (answered || !q) return;
    document.activeElement?.blur?.(); // supaya Enter = lanjut, bukan klik ulang tombol terakhir
    setPick(k);
    const ok = q.ok.includes(q.labels[k]);
    setScore(s => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }));
    setRes(r => ({ ...r, [q.id]: ok ? 1 : 0 }));
    if (kind === "hanzi") speak(q.word);
  };
  const next = () => {
    setPick(null);
    if (pos + 1 >= deck.length) { setDeck(makeDeck(qs, res)); setPos(0); } else setPos(p => p + 1);
  };

  const h = useRef();
  h.current = { choose, next, answered, n: q ? q.labels.length : 0 };
  useEffect(() => {
    const onKey = ev => {
      if (["SELECT", "INPUT", "TEXTAREA"].includes(ev.target.tagName) || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.target.tagName === "BUTTON" && (ev.key === "Enter" || ev.key === " ")) return;
      const c = h.current;
      if (ev.key === "Enter" && c.answered) { ev.preventDefault(); c.next(); }
      else if (/^[1-5]$/.test(ev.key) && +ev.key <= c.n) c.choose(+ev.key - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  if (!q) return null;
  const mastered = qs.filter(x => res[x.id] === 1).length;
  const e = kind === "hanzi" ? lookup(q.word) : null;
  const right = answered && q.ok.includes(q.labels[pick]);
  const also = answered && q.ok.length > 1; // lebih dari satu jawaban benar

  return (
    <section>
      <div className="progress">
        <span>{pos + 1} / {deck.length}</span>
        <div className="bar"><i style={{ width: (mastered / qs.length) * 100 + "%" }} /></div>
        <span>{t.sim.mastered(mastered, qs.length)}</span>
      </div>
      <div className="ord-card sim-q">
        <div className="ord-head">
          <span className="mono">{kind === "hanzi" ? "形近字 · " + t.sim.pickHanzi : "近义词 · " + t.sim.pickWord}</span>
          {score.n > 0 && <span className="mono">{t.read.session(score.ok, score.n)}</span>}
        </div>

        {kind === "hanzi" ? (
          <div className="sim-q-word" data-gloss>
            <div className="sim-q-hz">
              {[...q.word].map((ch, i) => ch === q.blank && i === q.word.indexOf(q.blank)
                ? <span key={i} className={"sim-q-blank" + (answered ? " ok" : "")}>{answered ? ch : "？"}</span>
                : <span key={i}>{ch}</span>)}
            </div>
            {e && <div className="sim-py">{e.p}</div>}
            {e && <div className="sim-mean">{lang === "en" ? e.en : e.id}</div>}
          </div>
        ) : (
          <div className="read-q sim-q-sent" data-gloss>
            <Blank s={q.s} fill={answered ? (right ? q.labels[pick] : q.answer) : null} />
            {answered && <div className="lis-qt">{tr(q.tr)}</div>}
          </div>
        )}

        <div className={kind === "hanzi" ? "sim-opts-hz" : "read-words sim-opts-kata"}>
          {q.labels.map((l, k) => {
            let cls = "opt hz2 lis-opt";
            if (answered && q.ok.includes(l)) cls += " right";
            else if (pick === k) cls += " wrong";
            return (
              <button key={k} className={cls} onClick={() => choose(k)} disabled={answered}>
                <small className="opt-n">{LETTERS[k]}</small>{l}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="ord-result">
            <div className="ord-verdict">{right ? <><Icon name="check" /> {t.lis.right}</> : t.lis.wrong}</div>
            {also && <p className="sim-also">{t.sim.also(q.ok.join(" / "))}</p>}
            {kind === "hanzi" ? <HanziCard g={q.g} /> : <p className="sim-tip"><b>{t.sim.diff}</b> {tr(q.g.note)}</p>}
          </div>
        )}
      </div>
      <div className="controls ord-controls lis-controls">
        {answered
          ? <button className="btn solid" onClick={next}>{t.next} <Icon name="arrowRight" /></button>
          : <button className="btn" onClick={next}>{t.ord.skip}</button>}
      </div>
      <div className="keys"><kbd>1</kbd>–<kbd>5</kbd> {t.keyAnswer} · <kbd>Enter</kbd> {t.keyNext}</div>
    </section>
  );
}

// Tombol "kembali ke atas": muncul setelah halaman digulir cukup jauh (daftar kartu Mirip sangat panjang).
function ToTop() {
  const { t } = useLang();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 900);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const up = () => {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
  };
  // portal ke <body>: induknya punya transform (animasi), yang membuat position:fixed ikut tergulir
  return createPortal(
    <button className={"to-top" + (show ? " show" : "")} onClick={up} aria-label={t.toTop} title={t.toTop} tabIndex={show ? 0 : -1}>
      <Icon name="arrowUp" />
    </button>,
    document.body
  );
}

export default function SimilarView({ hzFont, setHzFont }) {
  const { t } = useLang();
  const [kind, setKind] = useState(() => getItem("hsk-mirip-kind") || "hanzi");
  const [mode, setMode] = useState(() => getItem("hsk-mirip-mode") || "learn");
  const [lv, setLv] = useState(() => getItem("hsk-mirip-lv") || "all");
  const [q, setQ] = useState("");
  useEffect(() => { setItem("hsk-mirip-kind", kind); setItem("hsk-mirip-mode", mode); setItem("hsk-mirip-lv", lv); }, [kind, mode, lv]);

  const groups = useMemo(() => (kind === "hanzi" ? HANZI : KATA).filter(g => lv === "all" || g.lv <= +lv), [kind, lv]);
  const shown = useMemo(() => {
    const s = q.trim();
    if (!s) return groups;
    return groups.filter(g => (kind === "hanzi" ? g.chars.some(c => s.includes(c.c) || c.w.includes(s) || c.p.includes(s)) : g.words.some(w => s.includes(w) || w.includes(s))));
  }, [groups, q, kind]);

  return (
    <>
      <div className="toolbar">
        <div className="seg sim-seg" role="tablist">
          <button className={kind === "hanzi" ? "on" : ""} onClick={() => setKind("hanzi")}>形近字 · {t.sim.hanzi}</button>
          <button className={kind === "kata" ? "on" : ""} onClick={() => setKind("kata")}>近义词 · {t.sim.kata}</button>
        </div>
        <select className="chip" value={lv} onChange={e => setLv(e.target.value)} aria-label="HSK">
          <option value="all">HSK 1–4</option>
          {[1, 2, 3].map(l => <option key={l} value={l}>{t.sim.upTo(l)}</option>)}
        </select>
        {setHzFont && <HzFontSelect value={hzFont} onChange={setHzFont} />}
        <button className={"chip" + (mode === "learn" ? " on" : "")} onClick={() => setMode("learn")}>{t.sim.learn}</button>
        <button className={"chip" + (mode === "practice" ? " on" : "")} onClick={() => setMode("practice")}>{t.sim.practice}</button>
      </div>

      {mode === "learn" ? (
        <section>
          <div className="sim-search">
            <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder={t.sim.search} aria-label={t.sim.search} />
            <span className="mono">{t.sim.count(shown.length)}</span>
          </div>
          <div className="gloss-tip"><Icon name="volume" /> {t.sim.hint}</div>
          <div className="sim-grid">
            {shown.map(g => (kind === "hanzi" ? <HanziCard key={g.id} g={g} /> : <KataCard key={g.id} g={g} />))}
          </div>
          <ToTop />
        </section>
      ) : (
        <Practice key={kind + lv} kind={kind} groups={groups} />
      )}
    </>
  );
}
