// Blok (select) hanzi di area bertanda [data-gloss] → popup berisi pinyin & arti, otomatis.
// Dipasang sekali di Study; dipakai oleh Menyimak (teks audio, pernyataan, pertanyaan) dan Membaca.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gloss, hasHan, loadPinyin } from "../lib/gloss.js";
import { useLang } from "../lib/i18n.jsx";
import { speak } from "../lib/speech.jsx";
import Icon from "./Icon.jsx";

const MAX = 40; // pilihan lebih panjang dari ini dianggap bukan "cari arti" (mis. blok satu paragraf)
const touch = () => window.matchMedia("(pointer: coarse)").matches;

/** Teks & posisi pilihan saat ini kalau ada di dalam [data-gloss], selain itu null. */
function readSelection() {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
  const range = sel.getRangeAt(0);
  const node = range.commonAncestorContainer;
  const el = node.nodeType === 1 ? node : node.parentElement;
  if (!el?.closest("[data-gloss]")) return null;
  // teks ruby (pinyin di <rt>) tidak ikut dihitung
  const frag = range.cloneContents();
  frag.querySelectorAll("rt, rp").forEach(x => x.remove());
  const text = frag.textContent.replace(/\s+/g, "");
  if (!text || !hasHan(text) || [...text].length > MAX) return null;
  const r = range.getBoundingClientRect();
  return { text, rect: { left: r.left, top: r.top, bottom: r.bottom, width: r.width } };
}

export default function SelectionGloss() {
  const { t, lang } = useLang();
  const [sel, setSel] = useState(null);     // { text, rect }
  const [, setReady] = useState(0);         // render ulang setelah pinyin-pro dimuat
  const box = useRef(null);
  const inside = useRef(false);             // interaksi terakhir di dalam popup (jangan tutup)
  const [pos, setPos] = useState({ left: 0, top: 0, below: true });

  useEffect(() => {
    let timer = null;
    const update = () => {
      const s = readSelection();
      if (s) { setSel(s); loadPinyin().then(() => setReady(n => n + 1), () => {}); }
      else if (!inside.current) setSel(null);
    };
    const onChange = () => { clearTimeout(timer); timer = setTimeout(update, 120); };
    const onDown = e => { inside.current = !!box.current?.contains(e.target); };
    const onKey = e => { if (e.key === "Escape") { setSel(null); window.getSelection()?.removeAllRanges(); } };
    // posisi ikut bergeser saat halaman digulir / ukuran berubah
    const onMove = () => { const s = readSelection(); if (s) setSel(p => (p && p.text === s.text ? { ...p, rect: s.rect } : p)); };
    document.addEventListener("selectionchange", onChange);
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("selectionchange", onChange);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
    };
  }, []);

  // taruh popup di bawah pilihan (di HP selalu di bawah, karena menu salin bawaan muncul di atas)
  useLayoutEffect(() => {
    if (!sel || !box.current) return;
    const b = box.current.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, r = sel.rect;
    const left = Math.max(8, Math.min(W - b.width - 8, r.left + r.width / 2 - b.width / 2));
    const fitsBelow = r.bottom + 12 + b.height < H - 8;
    const below = touch() || fitsBelow || r.top - 12 - b.height < 8;
    const top = below ? r.bottom + 12 : r.top - 12 - b.height;
    setPos({ left, top: Math.max(8, Math.min(H - b.height - 8, top)), below });
  }, [sel, lang]);

  if (!sel) return null;
  const g = gloss(sel.text, lang);
  const showParts = !g.whole || g.parts.length > 1;

  return (
    <div className={"gloss-pop" + (pos.below ? "" : " above")} ref={box} role="dialog" aria-label={t.gloss.title}
      style={{ left: pos.left, top: pos.top }}
      onMouseDown={e => e.preventDefault()} /* klik di popup tidak menghapus blok teks */>
      <div className="gloss-head">
        <span className="gloss-hz">{g.text}</span>
        <button className="gloss-say" onClick={() => speak(g.text)} aria-label={t.gloss.listen}><Icon name="volume" /></button>
        <button className="gloss-x" onClick={() => { inside.current = false; setSel(null); window.getSelection()?.removeAllRanges(); }}
          aria-label={t.gloss.close}><Icon name="x" /></button>
      </div>
      <div className="gloss-py">{g.pinyin}</div>
      {g.whole && <div className="gloss-mean">{g.whole.mean}</div>}
      {showParts && (
        <ul className="gloss-parts">
          {g.parts.map((p, i) => (
            <li key={i}>
              <span className="gp-h">{p.h}</span>
              <span className="gp-p">{p.p}</span>
              <span className={"gp-m" + (p.mean ? "" : " none")}>{p.mean || t.gloss.noMeaning}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="gloss-src">{t.gloss.source}</div>
    </div>
  );
}

/** Pemicu render ulang setelah pinyin-pro selesai dimuat (untuk ruby pinyin di teks). */
export function usePinyinReady() {
  const [ok, setOk] = useState(false);
  useEffect(() => { let alive = true; loadPinyin().then(() => alive && setOk(true), () => {}); return () => { alive = false; }; }, []);
  return ok;
}
