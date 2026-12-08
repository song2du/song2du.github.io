import Link from "next/link";
import { PostList, toSummary } from "@/components/post-list";
import { PublicationItem } from "@/components/publication-item";
import { ProjectItem } from "@/components/project-item";
import { SectionTitle } from "@/components/ui";
import { getPosts, getProjects, getPublications } from "@/lib/content";
import { site, type NewsItem } from "@/lib/site";

export default async function Home() {
  const [publications, projects, posts] = await Promise.all([getPublications(), getProjects(), getPosts()]);
  const selectedPublications = publications.filter((p) => p.selected);
  const selectedProjects = projects.filter((p) => p.selected);

  return (
    <div className="space-y-20">
      <section>
        <h1 className="font-serif text-[2.6rem] leading-tight font-medium tracking-[-0.015em] sm:text-5xl">{site.name}</h1>
        <p className="mt-3 font-serif text-xl leading-snug text-muted sm:text-[1.45rem]">
          <Emphasized text={site.statement} className="whitespace-nowrap text-accent" />
        </p>
        <p className="mt-5 text-[0.94rem] leading-6 text-muted">
          {site.headline}
          <br />
          {site.affiliation}
        </p>

        <div className="mt-10 space-y-4 leading-7">
          {site.bio.map((paragraph) => (
            <p key={paragraph}>
              {/* Pretendard has no true italic, so body emphasis is weight. Green is kept for links. */}
              <Emphasized text={paragraph} className="font-semibold not-italic" />
            </p>
          ))}
        </div>
        <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[0.94rem]">
          {site.links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noreferrer"
                className="text-muted underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {site.news.length > 0 && (
        <section>
          <SectionTitle>News</SectionTitle>
          <ul className="space-y-3">
            {site.news.slice(0, NEWS_SHOWN).map((item) => (
              <NewsRow key={item.date + item.text} item={item} />
            ))}
          </ul>
          {site.news.length > NEWS_SHOWN && (
            // Native <details>: no client JS. The toggle hides itself once opened.
            <details className="group mt-3">
              <summary className="cursor-pointer list-none text-[0.94rem] text-muted transition-colors hover:text-accent group-open:hidden [&::-webkit-details-marker]:hidden">
                Show all ({site.news.length})
              </summary>
              <ul className="space-y-3">
                {site.news.slice(NEWS_SHOWN).map((item) => (
                  <NewsRow key={item.date + item.text} item={item} />
                ))}
              </ul>
            </details>
          )}
        </section>
      )}

      {selectedPublications.length > 0 && (
        <section>
          <SectionTitle href="/publications/">Selected Publications</SectionTitle>
          <div className="space-y-8">
            {selectedPublications.map((p) => (
              <PublicationItem key={p.slug} publication={p} />
            ))}
          </div>
        </section>
      )}

      {selectedProjects.length > 0 && (
        <section>
          <SectionTitle href="/projects/">Selected Projects</SectionTitle>
          <div className="space-y-8">
            {selectedProjects.map((p) => (
              <ProjectItem key={p.slug} project={p} />
            ))}
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section>
          <SectionTitle href="/blog/">Recent Posts</SectionTitle>
          <PostList posts={posts.slice(0, 3).map(toSummary)} />
        </section>
      )}
    </div>
  );
}

// News items shown before the "Show all" toggle.
const NEWS_SHOWN = 5;

function NewsRow({ item }: { item: NewsItem }) {
  const label = item.linkLabel ?? "Read more";
  return (
    <li className="flex gap-4 text-[0.94rem] leading-6">
      <span className="w-16 shrink-0 tabular-nums text-faint">{item.date.replace("-", ".")}</span>
      <span>
        {item.text}
        {item.href && (
          <>
            {" "}
            {item.href.startsWith("http") ? (
              <a href={item.href} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                {label}
              </a>
            ) : (
              <Link href={item.href} className="text-accent hover:underline">
                {label}
              </Link>
            )}
          </>
        )}
      </span>
    </li>
  );
}

// Renders text from site.ts, turning *words* into emphasis.
function Emphasized({ text, className }: { text: string; className: string }) {
  return text.split("*").map((part, i) =>
    i % 2 === 1 ? (
      <em key={i} className={className}>
        {part}
      </em>
    ) : (
      part
    ),
  );
}
