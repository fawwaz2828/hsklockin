// Pilihan font hanzi (dipakai di Flashcard & Mirip). Nilainya disimpan di Study → class "hz-<font>" pada .study.
import { useLang } from "../lib/i18n.jsx";

export const HZ_FONTS = ["serif", "sans", "kai", "system"];

export default function HzFontSelect({ value, onChange }) {
  const { t } = useLang();
  return (
    <label className="font-switch">
      <span className="mono">{t.font.label}</span>
      <select className="chip" value={value} onChange={e => onChange(e.target.value)} aria-label={t.font.label}>
        {HZ_FONTS.map(f => <option key={f} value={f}>{t.font[f]}</option>)}
      </select>
    </label>
  );
}
