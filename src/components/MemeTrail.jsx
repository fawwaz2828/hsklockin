// Jejak foto meme yang muncul mengikuti kursor (pola "image trail" seperti footer extrafazant.nl).
// Setiap kali kursor bergerak sejauh lebar-layar / SPACING, satu foto muncul di posisi kursor,
// meluncur searah gerakan, lalu mengecil dan hilang. Mati di layar sentuh & saat reduced motion.
import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../lib/motion.js";

// semua foto di src/img (urut nama file); Vite mengubahnya jadi URL saat build
const MEMES = Object.values(import.meta.glob("../img/*.{jpg,jpeg,png,webp,gif}", { eager: true, import: "default" }));

const SPACING = 8; // makin besar = foto makin rapat

export default function MemeTrail({ target }) {
  const layer = useRef(null);

  useEffect(() => {
    const zone = target.current;
    const host = layer.current;
    if (!zone || !host || !MEMES.length) return;
    // laptop layar sentuh sering melapor "pointer: coarse" walau ada touchpad/mouse,
    // jadi cukup cek apakah ADA perangkat yang bisa hover; HP murni tetap dilewati
    if (prefersReducedMotion() || !window.matchMedia("(any-hover: hover)").matches) return;

    // muat semua foto lebih dulu supaya tidak berkedip saat pertama muncul
    MEMES.forEach(src => { new Image().src = src; });

    let next = 0, travelled = 0, lastX = 0, lastY = 0, started = false;
    let step = window.innerWidth / SPACING;
    const live = new Set();

    const spawn = (x, y, dx, dy) => {
      const img = document.createElement("img");
      img.className = "meme";
      img.src = MEMES[next];
      img.alt = "";
      img.draggable = false;
      host.appendChild(img);
      next = (next + 1) % MEMES.length;

      const tl = gsap.timeline({ onComplete: () => { live.delete(tl); img.remove(); } });
      live.add(tl);
      const tilt = () => gsap.utils.random(-10, 10);
      tl.fromTo(img,
        { xPercent: -50 + gsap.utils.random(-40, 40), yPercent: -50 + gsap.utils.random(-5, 5), scale: 1.3 },
        { scale: 1, duration: 0.6, ease: "elastic.out(2, 0.6)" })
        .fromTo(img,
          { x, y, rotation: tilt() },
          { x: `+=${dx * 4}`, y: `+=${dy * 4}`, rotation: tilt(), duration: 1.5, ease: "power4.out" }, "<")
        .to(img, { scale: 0, duration: 0.3, delay: 0.1, ease: "back.in(1.5)" });
    };

    const move = e => {
      const r = host.getBoundingClientRect(); // layer foto lebih lebar dari area (sampai tepi layar)
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (!started) { started = true; lastX = x; lastY = y; return; }
      const dx = x - lastX, dy = y - lastY;
      travelled += Math.abs(dx) + Math.abs(dy);
      if (travelled > step) { travelled = 0; spawn(x, y, dx, dy); }
      lastX = x; lastY = y;
    };
    const leave = () => { started = false; travelled = 0; };
    const resize = () => { step = window.innerWidth / SPACING; };

    zone.addEventListener("mousemove", move);
    zone.addEventListener("mouseleave", leave);
    window.addEventListener("resize", resize, { passive: true });
    return () => {
      zone.removeEventListener("mousemove", move);
      zone.removeEventListener("mouseleave", leave);
      window.removeEventListener("resize", resize);
      live.forEach(tl => tl.kill());
      host.replaceChildren();
    };
  }, [target]);

  return <div className="meme-trail" ref={layer} aria-hidden="true" />;
}
