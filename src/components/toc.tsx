"use client";

import { useSyncExternalStore, type MouseEvent } from "react";
import type { Lang } from "@/lib/languages";

// One h2 or h3 of the article, as rehype-slug left it.
export type TocHeading = { id: string; text: string; depth: 2 | 3 };

const LABEL: Record<Lang, string> = { en: "On this page", ko: "목차" };

// A heading counts as reached once it is this close to the top of the window.
const REACHED_PX = 120;

function subscribe(onChange: () => void) {
  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(onChange);
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
}

// The id of the section being read: the last heading above the line, or the last one at the end of the page.
function readingId(headings: TocHeading[]): string | null {
  const page = document.documentElement;
  if (window.scrollY > 0 && window.innerHeight + window.scrollY >= page.scrollHeight - 2) {
    return headings[headings.length - 1].id;
  }
  let current: string | null = null;
  for (const heading of headings) {
    const el = document.getElementById(heading.id);
    if (el && el.getBoundingClientRect().top <= REACHED_PX) current = heading.id;
  }
  return current;
}

// The article's headings as short lines at the left edge of the window, the one being read darker.
// Pointing at the lines, or tabbing into them, opens the list of titles. Shown from the width at
// which the lines fit beside the text column; in a window not much wider than that, the open list
// covers the edge of the text while it is open.
export function Toc({ headings, lang }: { headings: TocHeading[]; lang: Lang }) {
  const current = useSyncExternalStore(
    subscribe,
    () => readingId(headings),
    () => null,
  );

  const jump = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <nav
      aria-label={LABEL[lang]}
      className="group fixed top-1/2 left-3 z-20 hidden -translate-y-1/2 md:block print:hidden"
    >
      <div
        aria-hidden
        className="flex flex-col items-start gap-2.5 py-3 pr-8 pl-1 transition-opacity duration-150 group-focus-within:opacity-0 group-hover:opacity-0"
      >
        {headings.map((h) => (
          <span
            key={h.id}
            className={`h-0.5 rounded-full transition-colors ${h.depth === 2 ? "w-4" : "w-2.5"} ${
              h.id === current ? "bg-fg" : "bg-faint/45"
            }`}
          />
        ))}
      </div>
      <ol className="pointer-events-none absolute top-1/2 left-0 max-h-[70vh] w-52 -translate-x-1 -translate-y-1/2 overflow-y-auto rounded-xl border border-line bg-bg p-2 opacity-0 shadow-lg transition duration-150 group-focus-within:pointer-events-auto group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              onClick={(event) => jump(event, h.id)}
              aria-current={h.id === current ? "location" : undefined}
              className={`block rounded-md py-1 pr-2 text-[0.82rem] leading-snug transition-colors ${
                h.depth === 2 ? "pl-2" : "pl-5"
              } ${h.id === current ? "font-medium text-fg" : "text-muted"} hover:text-accent`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
