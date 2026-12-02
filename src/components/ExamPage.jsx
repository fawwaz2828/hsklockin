// Halaman mock test (#/ujian), dibuka dari tombol di beranda. Hanya ada kalau src/exam berisi soal lokal.
import { useLang, LangSwitch } from "../lib/i18n.jsx";
import { ThemeSwitch } from "../lib/theme.jsx";
import AccountButton from "./AccountButton.jsx";
import ExamView from "./ExamView.jsx";
import Icon from "./Icon.jsx";

export default function ExamPage() {
  const { t } = useLang();
  return (
    <section className="study exam-page">
      <header className="topbar">
        <a href="#/" className="mini-mark">HSKLOCKIN</a>
        <div className="topbar-right">
          <div className="toggles"><LangSwitch /><ThemeSwitch /></div>
          <a href="#/" className="back-link"><Icon name="arrowLeft" /> {t.home}</a>
          <AccountButton />
        </div>
      </header>
      <div className="container">
        <div className="study-head">
          <div>
            <h2 className="study-title">{t.soloTitle.exam}</h2>
            <div className="study-sub">{t.soloSub.exam}</div>
          </div>
        </div>
        <ExamView />
      </div>
    </section>
  );
}
