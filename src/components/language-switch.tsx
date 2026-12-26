import Link from "next/link";
import { LANG_LABEL, type Lang } from "@/lib/languages";

// English · 한국어 toggle at the top of a post or project. Hidden when there is only one version.
// `className` sets the spacing around it; pass "" when it sits in a row with other things.
export function LanguageSwitch({
  versions,
  current,
  className = "mt-5",
}: {
  versions: { lang: Lang; href: string }[];
  current: Lang;
  className?: string;
}) {
  if (versions.length < 2) return null;
  return (
    <nav aria-label="Language" className={`inline-flex rounded-lg border border-line p-0.5 text-sm ${className}`}>
      {versions.map((v) => (
        <Link
          key={v.lang}
          href={v.href}
          hrefLang={v.lang}
          lang={v.lang}
          aria-current={v.lang === current ? "page" : undefined}
          className={`rounded-md px-3 py-1 transition-colors ${
            v.lang === current ? "bg-surface font-medium text-fg" : "text-muted hover:text-accent"
          }`}
        >
          {LANG_LABEL[v.lang]}
        </Link>
      ))}
    </nav>
  );
}
