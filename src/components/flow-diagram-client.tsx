"use client";

import { useId, useState, type KeyboardEvent } from "react";
import type { ResolvedDiagram } from "@/lib/diagram-types";
import type { Lang } from "@/lib/languages";

// A diagram whose boxes explain themselves: hovering, focusing, or tapping a box shows
// its description in the panel beside the drawing (below it on a phone).
export function FlowDiagramClient({ diagram, lang }: { diagram: ResolvedDiagram; lang: Lang }) {
  const [activeId, setActiveId] = useState(diagram.start);
  const marker = useId();
  const active = diagram.nodes.find((n) => n.id === activeId) ?? diagram.nodes[0];

  function onKeyDown(event: KeyboardEvent<SVGGElement>, id: string) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    setActiveId(id);
  }

  return (
    <figure lang={lang} className="not-prose my-8 rounded-xl border border-line p-4 sm:p-5">
      <div className="grid items-start gap-5 sm:grid-cols-2">
        <svg
          viewBox={`0 0 ${diagram.width} ${diagram.height}`}
          role="group"
          aria-label={diagram.title}
          className="mx-auto block w-full"
          style={{ maxWidth: diagram.width }}
        >
          <defs>
            {(["plain", "strong", "reject"] as const).map((tone) => (
              <marker
                key={tone}
                id={`${marker}-${tone}`}
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 9 5 L 0 9 z" style={{ fill: EDGE_COLOR[tone] }} />
              </marker>
            ))}
          </defs>

          {diagram.edges.map((edge, i) => {
            const emphasized = edge.nodes?.includes(active.id) ?? false;
            const tone = edge.kind === "reject" ? "reject" : emphasized ? "strong" : "plain";
            return (
              <g key={i} style={{ opacity: edge.kind === "reject" && !emphasized ? 0.55 : 1, transition: "opacity 150ms" }}>
                <polyline
                  points={edge.points.map(([x, y]) => `${x},${y}`).join(" ")}
                  fill="none"
                  strokeWidth={emphasized ? 1.75 : 1.25}
                  strokeLinejoin="round"
                  strokeDasharray={edge.kind === "reject" ? "5 4" : undefined}
                  markerEnd={edge.arrow === false ? undefined : `url(#${marker}-${tone})`}
                  style={{ stroke: EDGE_COLOR[tone] }}
                />
                {edge.label && edge.labelAt && (
                  <text
                    x={edge.labelAt[0]}
                    y={edge.labelAt[1]}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={11.5}
                    // A background-colored outline keeps the label readable where it crosses a line.
                    style={{
                      fill: edge.kind === "reject" ? "var(--danger)" : "var(--muted)",
                      stroke: "var(--bg)",
                      strokeWidth: 4,
                      paintOrder: "stroke",
                    }}
                  >
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}

          {diagram.nodes.map((node) => {
            const isActive = node.id === active.id;
            const cx = node.x + node.w / 2;
            const cy = node.y + node.h / 2;
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={node.label}
                aria-pressed={isActive}
                onPointerEnter={() => setActiveId(node.id)}
                onFocus={() => setActiveId(node.id)}
                onClick={() => setActiveId(node.id)}
                onKeyDown={(event) => onKeyDown(event, node.id)}
                className="cursor-pointer outline-none"
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  rx={node.shape === "pill" ? node.h / 2 : 10}
                  strokeWidth={isActive ? 1.5 : 1}
                  style={{
                    fill: isActive ? "var(--accent-soft)" : node.shape === "pill" ? "var(--bg)" : "var(--surface)",
                    stroke: isActive ? "var(--accent)" : "var(--line)",
                    transition: "fill 150ms, stroke 150ms",
                  }}
                />
                <text
                  x={cx}
                  y={node.sub ? cy - 8 : cy}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={16}
                  fontWeight={600}
                  style={{ fill: "var(--fg)" }}
                >
                  {node.label}
                </text>
                {node.sub && (
                  <text
                    x={cx}
                    y={cy + 11}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={11.5}
                    style={{ fill: "var(--muted)" }}
                  >
                    {node.sub}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        <div aria-hidden className="min-h-40 min-w-0 text-[0.88rem] leading-6">
          <p className="font-semibold text-fg">{active.label}</p>
          <p className="mt-1 text-muted">{active.detail}</p>
          {active.sections.map((section) => (
            <div key={section.title} className="mt-3">
              <p className="text-xs font-semibold tracking-wide text-faint uppercase">{section.title}</p>
              {section.text && <p className="mt-0.5 text-muted">{section.text}</p>}
              {section.code && (
                <div className="mt-1.5 rounded-md bg-surface px-2.5 py-2">
                  {section.lang && (
                    <p className="mb-1 font-mono text-[0.65rem] leading-4 text-faint">{section.lang}</p>
                  )}
                  <pre className="font-mono text-[0.72rem] leading-5 break-words whitespace-pre-wrap text-fg">
                    {section.code.split("\n").map((line, i) => {
                      // A line too long for the box wraps to a deeper indent than where it started.
                      const hang = `${line.length - line.trimStart().length + 2}ch`;
                      return (
                        <span key={i} className="block min-h-5" style={{ paddingLeft: hang, textIndent: `-${hang}` }}>
                          {line}
                        </span>
                      );
                    })}
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <p aria-hidden className="mt-4 text-xs text-faint">
        {diagram.hint}
      </p>

      {/* Every box's description for screen readers, which don't get the hover panel. */}
      <dl className="sr-only">
        {diagram.nodes.map((node) => (
          <div key={node.id}>
            <dt>{node.label}</dt>
            <dd>
              {node.detail}{" "}
              {node.sections.map((s) => [s.title + ":", s.text, s.code].filter(Boolean).join(" ")).join(" ")}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

const EDGE_COLOR = {
  plain: "var(--faint)",
  strong: "var(--fg)",
  reject: "var(--danger)",
};
