"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { VimStatus } from "@/app/editor/hooks/use-vim-status";

// Vim's modes, each named by `editor.vim.<key>`.
const MODE_KEY = {
  normal: "normal",
  insert: "insert",
  visual: "visual",
  "visual line": "visualLine",
  "visual block": "visualBlock",
  replace: "replace",
} as const;

// Vim's mode, pending keys and `:` / `/` prompt, floating over the bottom of
// the pane: the mode is plain faint text on the page's colour, and only the
// prompt (a field to type in) gets a panel. Hidden while inserting: writing is
// the default state, so the page only shows Vim when you've left it.
//
// The pill stays mounted (opacity only, never `invisible`): the library
// focuses the prompt's input synchronously when it opens, before React has
// re-rendered, so the host must already be focusable. With the outline on
// (`besideOutline`), the pill sits left of it rather than on it.
export default function VimStatusPill({ status, hostRef, besideOutline = false }: {
  status: VimStatus;
  hostRef: React.RefObject<HTMLDivElement | null>;
  besideOutline?: boolean;
}) {
  const t = useTranslations("editor.vim");
  const { mode, prompting } = status;
  const modeKey = MODE_KEY[mode as keyof typeof MODE_KEY];
  const visible = prompting || mode !== "insert";
  const dot = mode.startsWith("visual") ? "bg-sage" : "bg-accent";

  return (
    <div className="pointer-events-none sticky bottom-0 z-20 h-0">
      <div
        aria-hidden={!visible}
        className={`absolute bottom-4 flex items-center gap-2 text-ui-caption text-fg-muted
          transition-[opacity,transform] duration-150
          ${prompting ? "rounded-full glass-panel px-3 py-1" : "rounded-md bg-surface px-1.5 py-0.5"}
          ${prompting ? "left-1/2 w-[min(32rem,calc(100%-2rem))] -translate-x-1/2" : besideOutline ? "right-4 md:right-60" : "right-4"}
          ${visible ? "pointer-events-auto opacity-100" : "translate-y-1 opacity-0"}`}
      >
        {!prompting && (
          <span role="status" className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={`size-1.5 rounded-full ${dot}`} />
            {modeKey ? t(modeKey) : mode}
          </span>
        )}
        {/* Owned by the Vim library, not React: see useVimStatus. */}
        <div ref={hostRef} className="vim-status-host" />
      </div>
    </div>
  );
}
