// Tab "Membaca": latihan 阅读 gaya HSK 1–4. Baca bacaan pendek, blok hanzi untuk melihat pinyin & arti
// (SelectionGloss), lalu jawab pertanyaan pemahaman. Pinyin di atas teks & terjemahan bisa dinyalakan.
import { useEffect, useMemo, useRef, useState } from "react";
import { loadReading, LEVELS } from "../data/reading/index.js";
import { segment, charPinyin } from "../lib/gloss.js";
import { useLang } from "../lib/i18n.jsx";
import Icon from "./Icon.jsx";
import { usePinyinReady } from "./SelectionGloss.jsx";
import { speak, stopSpeaking, useHasVoice } from "../lib/speech.jsx";
import { getItem, setItem } from "../lib/storage.js";
import { logActivity } from "../lib/stats.js";
import { SYNC_EVENT } from "../lib/cloud.js";
import { shuffled } from "../lib/order.js";

const KEY = "hsk-read"; // { passageId: 1 (semua benar) | 0 }
const load = () => { try { return JSON.parse(getItem(KEY) || "{}") || {}; } catch { return {}; } };
const LETTERS = ["A", "B", "C", "D", "E", "F"];
// jenis soal = bagian ujian HSK 4 阅读
const TYPES = ["fill", "mc", "cloze"];
const typeOf = p => p.type || "mc";
// yang belum dikuasai dulu, diacak
const makeDeck = (all, res) => [...shuffled(all.filter(p => res[p.id] !== 1)), ...shuffled(all.filter(p => res[p.id] === 1))];
/** Semua bentuk soal dijadikan daftar pertanyaan seragam: { labels: [...], ansPos, ... } */
function makeQs(p) {
  const type = typeOf(p);
  if (type === "fill") return p.items.map(it => ({ s: it.s, tr: it.tr, labels: p.words, ansPos: it.ans }));
  if (type === "cloze") return p.ans.map((a, i) => ({ blank: i, labels: p.opts.map((_, k) => LETTERS[k]), ansPos: a }));
  return p.qs.map(q => { const order = shuffled(q.opts.map((_, i) => i)); return { ...q, labels: order.map(i => q.opts[i]), ansPos: order.indexOf(q.ans) }; });
}
/** Teks utuh (kosong sudah diisi jawaban benar) untuk dibacakan. */
function fullText(p) {
  const type = typeOf(p);
  if (type === "fill") return p.items.map(it => it.s.replace("__", p.words[it.ans]).replace(/[AB]：/g, "")).join("\n");
  if (type === "cloze") return p.text.replace(/\{(\d+)\}/g, (_, i) => p.opts[p.ans[+i]]);
  return p.text;
}

/** Teks dengan pinyin (ruby) per kata; tanda baca tanpa pinyin. Pinyin kata kamus dipakai apa adanya,
 *  selain itu pinyin-pro dari seluruh teks (supaya 多音字 sesuai konteks). */
function RubyText({ text, on }) {
  if (!on) return text;
  const py = charPinyin(text); let at = 0;
  return segment(text).map((s, i) => {
    const n = [...s.h].length, from = at; at += n;
    if (!s.han) return <span key={i}>{s.h}</span>;
    const p = s.entry ? s.entry.p : py.slice(from, from + n).join("");
    return <ruby key={i}>{s.h}<rp>(</rp><rt>{p}</rt><rp>)</rp></ruby>;
  });
}

/** Tombol pilihan satu pertanyaan; setelah dijawab: benar hijau, pilihan salah merah. */
function Options({ q, a, onPick, words, letters }) {
  const answered = a !== undefined;
  return (
    <div className={letters ? "read-letters" : words ? "read-words" : "lis-opts" + (q.labels.length === 3 ? " n3" : "")}>
      {q.labels.map((label, k) => {
        let cls = "opt hz2 lis-opt";
        if (answered && k === q.ansPos) cls += " right";
        else if (a === k) cls += " wrong";
        return (
          <button key={k} className={cls} onClick={() => onPick(k)} disabled={answered}>
            {letters ? label : <><small className="opt-n">{LETTERS[k]}</small>{label}</>}
          </button>
        );
      })}
    </div>
  );
}

/** Teks dengan tempat kosong: `__` (satu kosong) atau {0} {1} … (选句填空). */
function Blanked({ text, on, fill }) {
  return text.split(/(__|\{\d+\})/).map((c, i) => {
    if (c === "__" || /^\{\d+\}$/.test(c)) {
      const k = c === "__" ? 0 : +c.slice(1, -1), f = fill(k);
      return <span key={i} className={"read-blank" + (f ? " ok" : "")}>{f ? <RubyText text={f} on={on} /> : c === "__" ? "\u3000\u3000" : `（${k + 1}）`}</span>;
    }
    return <RubyText key={i} text={c} on={on} />;
  });
}

const PART = { fill: ["第一部分", "选词填空"], mc: ["第二部分", "阅读理解"], cloze: ["第三部分", "选句填空"] };

export default function ReadingView({ defaultLevel = 4 }) {
  const { t, lang } = useLang();
  const hasVoice = useHasVoice();
  usePinyinReady(); // ruby pinyin memakai pinyin-pro setelah dimuat
  const [level, setLevel] = useState(() => +getItem("hsk-read-level") || defaultLevel);
  const [all, setAll] = useState(null);
  const [res, setRes] = useState(load);
  useEffect(() => { const on = () => setRes(load()); window.addEventListener(SYNC_EVENT, on); return () => window.removeEventListener(SYNC_EVENT, on); }, []);
  const [deck, setDeck] = useState([]);
  const [pos, setPos] = useState(0);
  const [qs, setQs] = useState([]);
  const [qsKey, setQsKey] = useState(null); // bacaan mana yang dimiliki `qs`
  const [ans, setAns] = useState([]);
  const [showPy, setShowPy] = useState(() => getItem("hsk-read-py") === "1");
  const [showTr, setShowTr] = useState(false);
  const [score, setScore] = useState({ ok: 0, n: 0 });
  const [part, setPart] = useState(() => getItem("hsk-read-part") || "all");

  useEffect(() => {
    const s = JSON.stringify(res);
    if (s !== (getItem(KEY) || "{}")) logActivity();
    setItem(KEY, s);
  }, [res]);
  useEffect(() => { setItem("hsk-read-level", String(level)); }, [level]);
  useEffect(() => { setItem("hsk-read-py", showPy ? "1" : "0"); }, [showPy]);
  useEffect(() => { setItem("hsk-read-part", part); }, [part]);
  // bagian ujian yang ada di level ini (HSK 4: 选词填空 / 阅读理解 / 选句填空)
  const types = useMemo(() => TYPES.filter(ty => (all || []).some(x => typeOf(x) === ty)), [all]);
  const curPart = types.includes(part) ? part : "all";
  const pool = useMemo(() => (all || []).filter(x => curPart === "all" || typeOf(x) === curPart), [all, curPart]);
  useEffect(() => {
    let alive = true;
    setAll(null);
    stopSpeaking();
    loadReading(level).then(p => { if (alive) setAll(p); });
    return () => { alive = false; };
  }, [level]);
  // kartu baru setiap ganti level / bagian
  useEffect(() => { if (all) { setDeck(makeDeck(pool, res)); setPos(0); } }, [pool]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => stopSpeaking, []);

  const p = deck.length ? deck[pos % deck.length] : null;
  // pertanyaan baru setiap ganti bacaan (langsung saat render, supaya pertanyaan lama tidak sempat tampil)
  const deckId = useMemo(() => ({}), [deck]);
  const qKey = p ? [deckId, pos, p.id] : null;
  if (p && !(qsKey && qsKey[0] === deckId && qsKey[1] === pos && qsKey[2] === p.id)) {
    setQsKey(qKey); setQs(makeQs(p)); setAns([]); setShowTr(false);
  }
  useEffect(() => stopSpeaking, [p]);
  const curQs = qsKey && p && qsKey[2] === p.id ? qs : [];
  const done = curQs.length > 0 && curQs.every((_, i) => ans[i] !== undefined);
  const allRight = done && curQs.every((q, i) => ans[i] === q.ansPos);
  const type = p ? typeOf(p) : "mc";

  const choose = (qi, k) => {
    if (ans[qi] !== undefined) return;
    const next = [...ans]; next[qi] = k; setAns(next);
    if (curQs.every((_, i) => next[i] !== undefined)) {
      const right = curQs.filter((q, i) => next[i] === q.ansPos).length;
      setScore(s => ({ ok: s.ok + right, n: s.n + curQs.length }));
      setRes(r => ({ ...r, [p.id]: right === curQs.length ? 1 : 0 }));
    }
  };
  const next = () => {
    if (pos + 1 >= deck.length) { setDeck(makeDeck(pool, res)); setPos(0); }
    else setPos(x => x + 1);
  };

  // keyboard: 1–4 jawab pertanyaan berikutnya, Enter lanjut, P pinyin, T terjemahan
  const handlers = useRef();
  handlers.current = { choose, qs: curQs, ans, done, next };
  useEffect(() => {
    const onKey = ev => {
      if (["SELECT", "INPUT", "TEXTAREA"].includes(ev.target.tagName) || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.target.tagName === "BUTTON" && (ev.key === "Enter" || ev.key === " ")) return;
      const h = handlers.current, key = ev.key.toLowerCase();
      if (key === "p") setShowPy(v => !v);
      else if (key === "t") setShowTr(v => !v);
      else if (ev.key === "Enter" && h.done) { ev.preventDefault(); h.next(); }
      else if (/^[1-6a-f]$/.test(key) && !h.done) {
        const qi = h.qs.findIndex((_, i) => h.ans[i] === undefined);
        const q = h.qs[qi], k = /\d/.test(key) ? +key - 1 : key.charCodeAt(0) - 97;
        if (q && k < q.labels.length) h.choose(qi, k);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const mastered = useMemo(() => pool.filter(x => res[x.id] === 1).length, [pool, res]);
  const levelSelect = (
    <select className="chip" value={level} onChange={ev => setLevel(+ev.target.value)} aria-label="HSK">
      {LEVELS.map(l => <option key={l} value={l}>HSK {l}</option>)}
    </select>
  );
  const partSelect = types.length > 1 && (
    <select className="chip" value={curPart} onChange={ev => setPart(ev.target.value)} aria-label={t.read.part}>
      <option value="all">{t.read.allParts}</option>
      {types.map(ty => <option key={ty} value={ty}>{PART[ty].join(" ")}</option>)}
    </select>
  );
  if (!all || !p || !curQs.length) return <div className="toolbar">{levelSelect}<span className="mono lis-loading">{t.loading}</span></div>;
  const tr = x => (lang === "en" ? x[1] : x[0]);

  return (
    <>
      <div className="toolbar">
        {levelSelect}
        {partSelect}
        <button className={"chip" + (showPy ? " on" : "")} onClick={() => setShowPy(v => !v)}>{t.read.pinyin}</button>
        <button className={"chip" + (showTr ? " on" : "")} onClick={() => setShowTr(v => !v)}>{t.read.translation}</button>
        <button className="chip" onClick={() => speak(fullText(p), 0.8)} disabled={!hasVoice}><Icon name="volume" /> {t.read.listen}</button>
      </div>

      <section>
        <div className="progress">
          <span>{(pos % deck.length) + 1} / {deck.length}</span>
          <div className="bar"><i style={{ width: (mastered / pool.length) * 100 + "%" }} /></div>
          <span>{t.read.mastered(mastered, pool.length)}</span>
        </div>

        <div className="ord-card read-card">
          <div className="ord-head">
            <span className="mono">HSK {level} · 阅读{types.length > 1 ? " · " + PART[type].join(" ") : ""}</span>
            {score.n > 0 && <span className="mono">{t.read.session(score.ok, score.n)}</span>}
          </div>
          <div className="gloss-tip"><Icon name="pen" /> {t.gloss.tip}</div>

          {type === "fill" && <>
            <div className="read-bank" data-gloss>
              {p.words.map((w, k) => <span key={k}><b>{LETTERS[k]}</b> {w}</span>)}
            </div>
            {curQs.map((q, qi) => (
              <div className="lis-q read-fill" key={p.id + qi}>
                <div className="read-q read-fill-s" data-gloss>
                  <b className="read-n">{qi + 1}.</b>
                  <div>
                    {q.s.split("\n").map((line, li) => (
                      <div key={li}><Blanked text={line} on={showPy} fill={() => (ans[qi] !== undefined ? q.labels[q.ansPos] : null)} /></div>
                    ))}
                    {(showTr || ans[qi] !== undefined) && <div className="lis-qt">{tr(q.tr)}</div>}
                  </div>
                </div>
                <Options q={q} a={ans[qi]} onPick={k => choose(qi, k)} words />
              </div>
            ))}
          </>}

          {type === "mc" && <>
            <div className="read-passage" data-gloss>
              {p.title && <h3 className="read-title"><RubyText text={p.title} on={showPy} /></h3>}
              <p className={"read-text" + (showPy ? " py" : "")}><RubyText text={p.text} on={showPy} /></p>
            </div>
            {(showTr || done) && <div className="lis-tr read-tr">{tr(p.tr)}</div>}
            {curQs.map((q, qi) => (
              <div className="lis-q" key={p.id + qi}>
                <div className="lis-qhead read-q" data-gloss>
                  ★ <RubyText text={q.q} on={showPy} />
                  {(showTr || ans[qi] !== undefined) && <span className="lis-qt"> — {tr(q.qt)}</span>}
                </div>
                <Options q={q} a={ans[qi]} onPick={k => choose(qi, k)} />
              </div>
            ))}
          </>}

          {type === "cloze" && <>
            <div className="read-passage" data-gloss>
              <p className={"read-text" + (showPy ? " py" : "")}>
                <Blanked text={p.text} on={showPy} fill={k => (ans[k] !== undefined ? p.opts[p.ans[k]] : null)} />
              </p>
            </div>
            {(showTr || done) && <div className="lis-tr read-tr">{tr(p.tr)}</div>}
            <ol className="read-sents" data-gloss>
              {p.opts.map((o, k) => <li key={k}><b>{LETTERS[k]}</b> <RubyText text={o} on={showPy} /></li>)}
            </ol>
            {curQs.map((q, qi) => (
              <div className="read-cloze-row" key={p.id + qi}>
                <span className="mono">（{qi + 1}）</span>
                <Options q={q} a={ans[qi]} onPick={k => choose(qi, k)} letters />
              </div>
            ))}
          </>}

          {done && (
            <div className="ord-result">
              <div className="ord-verdict">{allRight ? <><Icon name="check" /> {t.lis.right}</> : t.lis.wrong}</div>
            </div>
          )}
        </div>

        <div className="controls ord-controls lis-controls">
          {done
            ? <button className="btn solid" onClick={next}>{t.next} <Icon name="arrowRight" /></button>
            : <button className="btn" onClick={next}>{t.ord.skip}</button>}
        </div>
        <div className="keys">
          <kbd>1</kbd>–<kbd>6</kbd> / <kbd>A</kbd>–<kbd>F</kbd> {t.keyAnswer} · <kbd>Enter</kbd> {t.keyNext} · <kbd>P</kbd> {t.read.pinyin} · <kbd>T</kbd> {t.read.translation}
          <div className="hint" style={{ marginTop: 6, fontSize: 11 }}>{t.read.note}</div>
        </div>
      </section>
    </>
  );
}
