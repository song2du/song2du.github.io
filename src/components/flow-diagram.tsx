import { getDiagram } from "@/lib/content";
import type { Localized, ResolvedDiagram } from "@/lib/diagram-types";
import type { Lang } from "@/lib/languages";
import { FlowDiagramClient } from "./flow-diagram-client";

const HINT: Record<Lang, string> = {
  en: "Hover over a box, or tap it, to see what happens there.",
  ko: "상자에 마우스를 올리거나 눌러 보면 그 단계의 설명이 나온다.",
};

// Used from MDX as <FlowDiagram id="talkdeal-flow" /> or <FlowDiagram id="talkdeal-flow" lang="ko" />.
// Reads src/content/diagrams/<id>.json at build time and hands one language of it to the client.
export async function FlowDiagram({ id, lang = "en" }: { id: string; lang?: Lang }) {
  const diagram = await getDiagram(id);
  const text = (value: Localized) => (typeof value === "string" ? value : (value[lang] ?? value.en));

  const resolved: ResolvedDiagram = {
    title: text(diagram.title),
    hint: HINT[lang],
    width: diagram.width,
    height: diagram.height,
    start: diagram.start ?? diagram.nodes[0].id,
    nodes: diagram.nodes.map((node) => ({
      ...node,
      label: text(node.label),
      sub: node.sub && text(node.sub),
      detail: text(node.detail),
      sections: (node.sections ?? []).map((section) => ({
        title: text(section.title),
        text: section.text && text(section.text),
        code: section.code && text(section.code),
        lang: section.lang,
      })),
    })),
    edges: diagram.edges.map((edge) => ({ ...edge, label: edge.label && text(edge.label) })),
  };
  return <FlowDiagramClient diagram={resolved} lang={lang} />;
}
