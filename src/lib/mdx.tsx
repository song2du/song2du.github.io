import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import rehypeKatex from "rehype-katex";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { mdxComponents } from "@/components/mdx-components";
import { Toc, type TocHeading } from "@/components/toc";
import type { Lang } from "@/lib/languages";

// A text with fewer headings than this is short enough to read without a table of contents.
const TOC_MIN_HEADINGS = 4;

type HtmlNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: { id?: unknown };
  children?: HtmlNode[];
};

const textOf = (node: HtmlNode): string =>
  node.type === "text" ? (node.value ?? "") : (node.children ?? []).map(textOf).join("");

// Rehype plugin: notes every h2 and h3 with the id rehype-slug gave it. Runs right after rehype-slug.
function collectHeadings(into: TocHeading[]) {
  const visit = (node: HtmlNode) => {
    const id = node.properties?.id;
    if (node.type === "element" && (node.tagName === "h2" || node.tagName === "h3") && typeof id === "string") {
      into.push({ id, text: textOf(node).trim(), depth: node.tagName === "h2" ? 2 : 3 });
      return;
    }
    node.children?.forEach(visit);
  };
  return () => (tree: unknown) => visit(tree as HtmlNode);
}

// Compiles an MDX string at build time. Components in `mdxComponents`
// (e.g. <AgentDemo />, <Callout />) can be used in any post without importing them.
// With `toc` set to the text's language, a long text also gets a table of contents beside it.
export async function Mdx({ source, toc }: { source: string; toc?: Lang }) {
  const headings: TocHeading[] = [];
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm, remarkMath],
    rehypePlugins: [
      rehypeSlug,
      collectHeadings(headings),
      rehypeKatex,
      [rehypePrettyCode, { theme: { light: "github-light", dark: "github-dark" }, keepBackground: false }],
    ],
  });
  return (
    <>
      {toc && headings.length >= TOC_MIN_HEADINGS && <Toc headings={headings} lang={toc} />}
      <div className="prose max-w-none">
        <Content components={mdxComponents} />
      </div>
    </>
  );
}
