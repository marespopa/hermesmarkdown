"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import DemoFrame, { DemoCaret, MARK } from "./DemoFrame";
import { appliedSteps, typedText, useScriptLoop, type ScriptStep } from "./useScriptLoop";

// A diagram block is typed as fenced code (editor-typography.scss
// `.cm-codeblock`); once the caret leaves it, it becomes the drawn diagram in
// the editor's rendered-block frame (editor.scss `.cm-rendered-block`). The
// picture is static inline SVG in Mermaid's own default and dark colours, as
// the editor renders it for a light or dark page: nothing renders at runtime.
// The step names are in the page's language (landing.demo.render).
export function renderScript(boxes: readonly string[]): readonly ScriptStep[] {
  return [
    { type: `\`\`\`mermaid\nflowchart LR\n  ${boxes.join(" --> ")}\n\`\`\`` },
    { pause: 700 },
    { key: "ArrowDown" },
    { pause: 3000 },
  ];
}

// Mermaid's flowchart: lavender boxes edged in purple on light pages, charcoal
// edged in grey on dark ones; its lines and arrowheads in the ink.
function Diagram({ boxes }: { boxes: readonly string[] }) {
  return (
    <svg viewBox="0 0 330 62" className="w-full max-w-sm" data-testid="demo-diagram" style={{ fontFamily: '"trebuchet ms", verdana, arial, sans-serif' }}>
      {boxes.map((name, i) => (
        <g key={name} transform={`translate(${i * 120 + 1} 1)`}>
          <rect width="88" height="60" rx="0" className="fill-[#ECECFF] stroke-[#9370DB] dark:fill-[#1f2020] dark:stroke-[#cccccc]" strokeWidth="1" />
          <text x="44" y="35" textAnchor="middle" fontSize="15" className="fill-[#333333] dark:fill-[#cccccc]">
            {name}
          </text>
          {i < boxes.length - 1 && (
            <g className="fill-[#333333] stroke-[#333333] dark:fill-[#d3d3d3] dark:stroke-[#d3d3d3]">
              <path d="M88 30h24" strokeWidth="2" fill="none" />
              <path d="M110 25l8 5-8 5z" stroke="none" />
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

export default function DemoRender() {
  const t = useTranslations("landing.demo.render");
  const boxes = useMemo(() => [t("draft"), t("review"), t("ship")], [t]);
  const script = useMemo(() => renderScript(boxes), [boxes]);
  const { ref, state } = useScriptLoop(script);
  const left = appliedSteps(script, state).some((step) => "key" in step);
  const lines = typedText(script, state).split("\n");
  const title = <div className="cm-line">{t("intro")}</div>;
  if (left) {
    return (
      <DemoFrame frameRef={ref} label={t("label")}>
        {title}
        <div className="cm-rendered-block cm-rendered-block-mermaid">
          <div className="cm-rendered-block-frame">
            <div className="cm-rendered-block-body">
              <Diagram boxes={boxes} />
            </div>
          </div>
        </div>
        <div className="cm-line">
          <DemoCaret />
        </div>
      </DemoFrame>
    );
  }
  return (
    <DemoFrame frameRef={ref} label={t("label")}>
      {title}
      {lines.map((text, index) => {
        const edge = index === 0 ? "cm-codeblock-start" : text === "```" ? "cm-codeblock-end" : "";
        return (
          <div key={index} className={`cm-line cm-codeblock ${edge}`}>
            <span className={index === 0 || text === "```" ? MARK : undefined}>{text}</span>
            {index === lines.length - 1 && <DemoCaret />}
          </div>
        );
      })}
    </DemoFrame>
  );
}
