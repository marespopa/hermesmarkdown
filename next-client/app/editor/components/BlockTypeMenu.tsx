"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { EditorView } from "@codemirror/view";
import { HiCheck, HiChevronDown } from "react-icons/hi";
import Button from "@/app/components/Button";
import { blockTypeAt, setBlockType, type BlockType } from "../codemirror/block-type";

interface BlockTypeMenuProps {
  view: EditorView;
  /** Prevents the default on pointer/mouse down, keeping the editor's focus and selection. */
  keepFocus: (e: React.PointerEvent | React.MouseEvent) => void;
  /** Opens the menu above the trigger (docked toolbar at the screen's bottom). */
  opensUp?: boolean;
}

// The choices, each named by `editor.block.options.<type>`.
const OPTIONS: { type: "text" | "h1" | "h2" | "h3" | "bullet" | "numbered" | "todo" | "quote"; glyph: string }[] = [
  { type: "text", glyph: "Aa" },
  { type: "h1", glyph: "H1" },
  { type: "h2", glyph: "H2" },
  { type: "h3", glyph: "H3" },
  { type: "bullet", glyph: "•" },
  { type: "numbered", glyph: "1." },
  { type: "todo", glyph: "☐" },
  { type: "quote", glyph: "❝" },
];

// The trigger names the current type briefly: headings as H1–H6, the rest
// by `editor.block.short.<type>`.
const SHORT_KEYS = { text: "text", bullet: "bullet", numbered: "numbered", todo: "todo", quote: "quote" } as const;

// The selection toolbar's "Turn into" dropdown: names the current line's
// block type and turns the selected lines into another one.
export default function BlockTypeMenu({ view, keepFocus, opensUp = false }: BlockTypeMenuProps) {
  const t = useTranslations("editor.block");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = blockTypeAt(view.state);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    };
    const handlePointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("pointerdown", handlePointerDown, true);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("pointerdown", handlePointerDown, true);
    };
  }, [open]);

  const choose = (type: BlockType) => {
    setBlockType(type)(view);
    view.focus();
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative">
      <Button
        variant="unstyled"
        onPointerDown={keepFocus}
        onMouseDown={keepFocus}
        onClick={() => setOpen((value) => !value)}
        aria-label={t("turnInto")}
        aria-haspopup="menu"
        aria-expanded={open}
        title={t("turnInto")}
        className="flex h-7 items-center gap-1 rounded-lg pl-2.5 pr-2 text-ui-footnote font-medium text-fg hover:bg-fill transition-colors"
      >
        {current in SHORT_KEYS ? t(`short.${SHORT_KEYS[current as keyof typeof SHORT_KEYS]}`) : current.toUpperCase()}
        <HiChevronDown size={12} className="text-fg-muted" />
      </Button>
      {open && (
        <div
          role="menu"
          aria-label={t("turnInto")}
          className={`absolute left-0 ${opensUp ? "bottom-full mb-2" : "top-full mt-2"} w-48 rounded-xl glass-panel p-1 animate-in fade-in zoom-in-95 duration-100`}
        >
          <p className="px-2.5 pb-1 pt-1.5 text-ui-caption font-medium text-fg-muted">{t("turnInto")}</p>
          {OPTIONS.map((option) => (
            <Button
              key={option.type}
              variant="menu-row"
              role="menuitemradio"
              aria-checked={option.type === current}
              onPointerDown={keepFocus}
              onMouseDown={keepFocus}
              onClick={() => choose(option.type)}
            >
              <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-edge text-ui-caption font-semibold text-fg-muted">
                {option.glyph}
              </span>
              <span className="flex-1">{t(`options.${option.type}`)}</span>
              {option.type === current && <HiCheck size={14} aria-hidden="true" className="text-fg-muted" />}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
