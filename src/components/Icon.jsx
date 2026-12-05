/**
 * Ikon SVG garis (pengganti emoji). Ukuran ikut font-size (1em), warna ikut teks (currentColor).
 * Gaya sama dengan ikon lain di aplikasi: stroke 1.8, ujung membulat.
 */
const PATHS = {
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowUp: <path d="M12 19V5M6 11l6-6 6 6" />,
  check: <path d="M4.5 12.5l5 5L19.5 7" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  sliders: <><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></>,
  play: <path d="M7 4.5v15l12-7.5z" fill="currentColor" />,
  volume: <><path d="M11 5 6 9H3v6h3l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" /></>,
  replay: <><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" /><path d="M3.5 3.5V8H8" /></>,
  pen: <><path d="M15.5 4.5l4 4L8 20H4v-4z" /><path d="M13 7l4 4" /></>,
  chevron: <path d="M9 6l6 6-6 6" />,
  flame: <path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.3 2.2-5.4 3.6-7.6.4 1.6 1.3 2.8 2.4 3.2C11.6 7 13 4.6 15 3c.2 3 1.7 4.6 2.7 6.4.6 1.1.8 2.3.8 3.6 0 4.6-2.6 8-6.5 8z" />,
  // kura-kura: tempurung, kepala, kaki — untuk "pelan"
  slow: <><path d="M3.5 15.5a7 7 0 0 1 14 0z" /><path d="M7.5 15.5v3M13.5 15.5v3" /><path d="M17.5 13.5h1.5a2 2 0 0 0 0-4h-.5" /><path d="M6 12l2-3.5h5l2 3.5" /></>,
  done: <><circle cx="12" cy="12" r="9" /><path d="M8 12.5l3 3 5-6" /></>,
  // ikon tab navbar
  cards: <><rect x="3" y="7" width="13" height="14" rx="2" /><path d="M8 3.5h11a2 2 0 0 1 2 2V16" /></>,
  review: <><path d="M20 12a8 8 0 1 1-2.4-5.7" /><path d="M20 4v4.5h-4.5" /><path d="M12 8v4l2.5 2" /></>,
  quiz: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6" /><path d="M12 17.2v.1" /></>,
  headphones: <><path d="M4 15v-3a8 8 0 0 1 16 0v3" /><rect x="3" y="14" width="4.5" height="6.5" rx="1.5" /><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.5" /></>,
  openBook: <><path d="M12 6.5C10 5 7 4.5 3 5v13.5c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5z" /><path d="M12 6.5V20" /></>,
  similar: <><rect x="3" y="3" width="12" height="12" rx="2" /><rect x="9" y="9" width="12" height="12" rx="2" /></>,
  order: <><rect x="3" y="4" width="11" height="4.5" rx="1.2" /><rect x="7" y="10" width="14" height="4.5" rx="1.2" /><rect x="3" y="16" width="8" height="4.5" rx="1.2" /></>,
  list: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" strokeWidth="2.6" /></>,
};

export default function Icon({ name, size = "1em", className = "", title }) {
  return (
    <svg
      className={"ico " + className} viewBox="0 0 24 24" width={size} height={size}
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden={title ? undefined : "true"} role={title ? "img" : undefined}
    >
      {title && <title>{title}</title>}
      {PATHS[name]}
    </svg>
  );
}
