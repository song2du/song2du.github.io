import type { Lang } from "./languages";

// Shape of a diagram file in `src/content/diagrams/<id>.json`.
// Embed one in any MDX page with `<FlowDiagram id="<id>" />` (add `lang="ko"` on a Korean page).
// Positions are in the diagram's own units: the drawing is `width` x `height` and scales to fit.

// Text is either one string, or one per language. A missing language falls back to English.
export type Localized = string | ({ en: string } & Partial<Record<Lang, string>>);

// A titled block in a box's description, e.g. "Input" or "Output".
export type DiagramSection = {
  title: Localized;
  text?: Localized;
  code?: Localized; // shown as-is in a monospace block, e.g. a sample of the data
  lang?: string; // small label on top of the code block, e.g. "XML" or "Python"
};

export type DiagramNode = {
  id: string;
  label: Localized;
  sub?: Localized; // optional small second line inside the box
  x: number; // top-left corner
  y: number;
  w: number;
  h: number;
  shape?: "box" | "pill"; // "pill" for people and other things outside the system
  // Shown next to the diagram while the box is hovered, focused, or tapped.
  detail: Localized;
  sections?: DiagramSection[];
};

export type DiagramEdge = {
  points: [number, number][]; // the line's corners, start to end
  arrow?: boolean; // arrowhead at the end; default true
  kind?: "reject"; // drawn dashed, in the warning color
  label?: Localized;
  labelAt?: [number, number]; // center of the label
  nodes?: string[]; // node ids; the line is emphasized while one of them is active
};

export type Diagram = {
  title: Localized; // what the diagram shows, for screen readers
  width: number;
  height: number;
  start?: string; // node shown first; defaults to the first node
  nodes: DiagramNode[];
  edges: DiagramEdge[];
};

// One language of a diagram, as the client component receives it.
export type ResolvedDiagram = {
  title: string;
  hint: string;
  width: number;
  height: number;
  start: string;
  nodes: (Omit<DiagramNode, "label" | "sub" | "detail" | "sections"> & {
    label: string;
    sub?: string;
    detail: string;
    sections: { title: string; text?: string; code?: string; lang?: string }[];
  })[];
  edges: (Omit<DiagramEdge, "label"> & { label?: string })[];
};
