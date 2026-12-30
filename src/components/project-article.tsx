import type { Metadata } from "next";
import { LanguageSwitch } from "@/components/language-switch";
import { DraftBadge, LinkRow, TagList } from "@/components/ui";
import { projectVersions, type Project, type ProjectVersion } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { projectHref } from "@/lib/languages";
import { Mdx } from "@/lib/mdx";

// Renders one language version of a project. Used by /projects/<slug>/ and /projects/<slug>/<lang>/.
export function ProjectArticle({ project: p, version }: { project: Project; version: ProjectVersion }) {
  const versions = projectVersions(p);
  const hasLinks = Object.keys(p.links).length > 0;
  return (
    <article lang={version.lang}>
      <header className="mb-12">
        <p className="text-sm tabular-nums text-faint">{p.period ?? formatDate(p.date, "short")}</p>
        <h1 className="mt-3 text-3xl leading-tight font-bold tracking-tight sm:text-[2.1rem]">
          {version.title}
          {p.draft && <DraftBadge />}
        </h1>
        <p className="mt-4 text-lg leading-7 text-muted">{version.summary}</p>
        {version.award && <p className="mt-3 font-medium text-fg">{version.award}</p>}
        {/* The language switch and the links (Code, Paper, ...) share one row. */}
        {(versions.length > 1 || hasLinks) && (
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <LanguageSwitch
              versions={versions.map((v) => ({ lang: v.lang, href: projectHref(p, v.lang) }))}
              current={version.lang}
              className=""
            />
            <LinkRow links={p.links} />
          </div>
        )}
        {p.tags.length > 0 && (
          <div className="mt-5">
            <TagList tags={p.tags} />
          </div>
        )}
      </header>

      <Mdx source={version.body} toc={version.lang} />
    </article>
  );
}

// Title, description, and hreflang alternates for one version of a project.
export function projectMetadata(project: Project, version: ProjectVersion): Metadata {
  return {
    title: version.title,
    description: version.summary,
    alternates: {
      canonical: projectHref(project, version.lang),
      languages: Object.fromEntries(projectVersions(project).map((v) => [v.lang, projectHref(project, v.lang)])),
    },
  };
}
