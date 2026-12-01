/**
 * Ikon SVG garis (pengganti emoji). Ukuran ikut font-size (1em), warna ikut teks (currentColor).
 * Gaya sama dengan ikon lain di aplikasi: stroke 1.8, ujung membulat.
 */
const PATHS = {
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  check: <path d="M4.5 12.5l5 5L19.5 7" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  play: <path d="M7 4.5v15l12-7.5z" fill="currentColor" />,
  replay: <><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" /><path d="M3.5 3.5V8H8" /></>,
  pen: <><path d="M15.5 4.5l4 4L8 20H4v-4z" /><path d="M13 7l4 4" /></>,
  chevron: <path d="M9 6l6 6-6 6" />,
  flame: <path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.3 2.2-5.4 3.6-7.6.4 1.6 1.3 2.8 2.4 3.2C11.6 7 13 4.6 15 3c.2 3 1.7 4.6 2.7 6.4.6 1.1.8 2.3.8 3.6 0 4.6-2.6 8-6.5 8z" />,
  // kura-kura: tempurung, kepala, kaki — untuk "pelan"
  slow: <><path d="M3.5 15.5a7 7 0 0 1 14 0z" /><path d="M7.5 15.5v3M13.5 15.5v3" /><path d="M17.5 13.5h1.5a2 2 0 0 0 0-4h-.5" /><path d="M6 12l2-3.5h5l2 3.5" /></>,
  done: <><circle cx="12" cy="12" r="9" /><path d="M8 12.5l3 3 5-6" /></>,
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
