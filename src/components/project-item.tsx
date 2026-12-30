import Link from "next/link";
import type { Project } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { LANG_LABEL } from "@/lib/languages";
import { DraftBadge, LinkRow, TagList } from "./ui";

export function ProjectItem({ project: p }: { project: Project }) {
  const languages = [p.lang, ...p.translations.map((t) => t.lang)];
  return (
    <article>
      {/* The period and languages always sit on their own line under the title, so a long title
          and a short one look the same. */}
      <div>
        <h3 lang={p.lang} className="font-semibold leading-snug">
          <Link href={`/projects/${p.slug}/`} className="transition-colors hover:text-accent">
            {p.title}
          </Link>
          {p.draft && <DraftBadge />}
        </h3>
        <span className="block text-xs tabular-nums text-faint">
          {p.period ?? formatDate(p.date, "short")}
          {/* Only worth mentioning when it isn't the default English-only project. */}
          {(languages.length > 1 || p.lang !== "en") && (
            <>
              <span className="mx-1.5">·</span>
              {languages.map((l) => LANG_LABEL[l]).join(" / ")}
            </>
          )}
        </span>
      </div>
      <p className="mt-1.5 text-[0.94rem] leading-6 text-muted">{p.summary}</p>
      {p.award && <p className="mt-1.5 text-sm font-medium text-fg">{p.award}</p>}
      {p.tags.length > 0 && (
        <div className="mt-3">
          <TagList tags={p.tags} />
        </div>
      )}
      {Object.keys(p.links).length > 0 && (
        <div className="mt-3">
          <LinkRow links={p.links} />
        </div>
      )}
    </article>
  );
}
