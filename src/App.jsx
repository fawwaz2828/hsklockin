import { useEffect, useState } from "react";
import { startSmoothScroll, scrollTop } from "./lib/motion.js";
import Home from "./components/Home.jsx";
import Study from "./components/Study.jsx";
import ExamPage from "./components/ExamPage.jsx";
import { HAS_EXAM } from "./components/ExamView.jsx";

// Routing sederhana lewat hash: #/  ·  #/flashcard  ·  #/ulang  ·  #/kuis  ·  #/simak  ·  #/baca  ·  #/susun  ·  #/ujian  ·  #/daftar
const ROUTES = { flashcard: "cards", ulang: "review", kuis: "quiz", simak: "listen", baca: "read", mirip: "similar", susun: "order", ujian: "exam", daftar: "list" };
const VIEW_TO_ROUTE = { cards: "flashcard", review: "ulang", quiz: "kuis", listen: "simak", read: "baca", similar: "mirip", order: "susun", exam: "ujian", list: "daftar" };

const readRoute = () => {
  const v = ROUTES[window.location.hash.replace(/^#\/?/, "")] || null;
  return v === "exam" && !HAS_EXAM ? null : v; // tanpa soal lokal (mis. di Vercel), #/ujian kembali ke beranda
};

export const go = view => {
  window.location.hash = view ? "/" + VIEW_TO_ROUTE[view] : "/";
};

export default function App() {
  const [view, setView] = useState(readRoute);

  useEffect(() => startSmoothScroll(), []);
  useEffect(() => {
    const on = () => { setView(readRoute()); scrollTop(); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  if (view === "exam") return <ExamPage />; // halaman sendiri, dibuka dari beranda
  return view ? <Study view={view} setView={go} /> : <Home />;
}
