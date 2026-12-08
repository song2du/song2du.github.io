"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CATEGORIES, isCategory, type Category } from "@/lib/categories";
import { PostList, type PostSummary } from "./post-list";

// Filters live in the URL (/blog/?category=paper-review&tag=llm&tag=hci) so a filtered view can be shared.
// Several tags narrow the list: a post must carry all of them.
export function BlogFilter({ posts }: { posts: PostSummary[] }) {
  const params = useSearchParams();
  const category = params.get("category");
  return (
    <BlogFilterView
      posts={posts}
      category={isCategory(category) ? category : null}
      selected={params.getAll("tag")}
    />
  );
}

// Tags shown before the "+N more" toggle.
const TAGS_SHOWN = 5;

function href(category: Category | null, selected: string[]) {
  const query = new URLSearchParams();
  if (category) query.set("category", category);
  selected.forEach((t) => query.append("tag", t));
  const qs = query.toString();
  return qs ? `/blog/?${qs}` : "/blog/";
}

// Rendered on its own (no filters active) as the static HTML before the URL is read.
export function BlogFilterView({
  posts,
  category,
  selected,
}: {
  posts: PostSummary[];
  category: Category | null;
  selected: string[];
}) {
  const inCategory = category ? posts.filter((p) => p.category === category) : posts;
  const visible = inCategory.filter((p) => selected.every((t) => p.tags.includes(t)));

  // Tags in the current category, most used first. The order stays put while tags are picked.
  const counts = new Map<string, number>();
  inCategory.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);

  // Offer only tags that still lead to a post: the selected ones, and those the visible posts carry.
  // A selected tag from a shared link stays listed even with no match, so it can be turned off.
  const stillUseful = new Set(visible.flatMap((p) => p.tags));
  const tags = [...ranked, ...selected.filter((t) => !counts.has(t))].filter(
    (t) => selected.includes(t) || stillUseful.has(t),
  );

  // Collapsed, the row keeps the most used tags plus the selected ones, wherever they rank.
  const [expanded, setExpanded] = useState(false);
  const shownTags = expanded ? tags : tags.filter((t, i) => i < TAGS_SHOWN || selected.includes(t));
  const hiddenCount = tags.length - shownTags.length;

  const tabs = [
    { slug: null, label: "All", count: posts.length },
    ...CATEGORIES.map((c) => ({ ...c, count: posts.filter((p) => p.category === c.slug).length })),
  ];

  return (
    <div>
      <nav aria-label="Categories" className="flex gap-5 border-b border-line text-[0.94rem]">
        {tabs.map((t) => {
          const active = t.slug === category;
          return (
            <Link
              key={t.label}
              href={href(t.slug, [])}
              scroll={false}
              replace
              aria-current={active ? "page" : undefined}
              className={`-mb-px border-b-2 pb-2.5 transition-colors ${
                active ? "border-fg font-medium text-fg" : "border-transparent text-muted hover:text-accent"
              }`}
            >
              {t.label} <span className="text-xs tabular-nums text-faint">{t.count}</span>
            </Link>
          );
        })}
      </nav>

      {tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Tags">
          {shownTags.map((t) => {
            const active = selected.includes(t);
            return (
              <Link
                key={t}
                href={href(category, active ? selected.filter((s) => s !== t) : [...selected, t])}
                scroll={false}
                replace
                aria-current={active ? "true" : undefined}
                className={`rounded-full px-2.5 py-1 text-xs transition-colors ${
                  active ? "bg-fg text-bg" : "bg-surface text-muted hover:text-accent"
                }`}
              >
                #{t}
              </Link>
            );
          })}
          {(expanded ? tags.length > TAGS_SHOWN : hiddenCount > 0) && (
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
              className="rounded-full px-2.5 py-1 text-xs text-muted transition-colors hover:text-accent"
            >
              {expanded ? "Show less" : `+${hiddenCount} more`}
            </button>
          )}
        </div>
      )}

      <div className="mt-10">
        <PostList posts={visible} empty="No posts match this filter." />
      </div>
    </div>
  );
}
