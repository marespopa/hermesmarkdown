"use client";

import React, { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import Button from "@/app/components/Button";
import PrivateBadge from "@/app/components/PrivateBadge";

interface PrivateNoteVeilProps {
  title: string;
  /** Focus "Show note" when this pane is the active one. */
  isActivePane: boolean;
  onShowNote: () => void;
  onShowAll: () => void;
}

// Shown in place of the editor for a private note until it's revealed. The
// note's text is never rendered here, only its title.
export default function PrivateNoteVeil({ title, isActivePane, onShowNote, onShowAll }: PrivateNoteVeilProps) {
  const t = useTranslations("editor.private");
  const showNoteRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isActivePane) showNoteRef.current?.focus({ preventScroll: true });
  }, [isActivePane]);

  return (
    <div className="flex h-full items-center justify-center p-6" data-testid="private-note-veil">
      <section
        aria-label={t("label")}
        className="flex w-full max-w-sm flex-col items-center gap-4 rounded-xl border border-edge bg-surface p-6 text-center"
      >
        <div className="flex flex-col items-center gap-1.5">
          <span className="flex items-center gap-1.5 text-ui-footnote font-medium text-fg-muted">
            <PrivateBadge />
            {t("label")}
          </span>
          <h2 className="max-w-full truncate text-ui-body font-semibold text-fg">{title}</h2>
        </div>
        <div className="flex w-full flex-col gap-2">
          <Button ref={showNoteRef} variant="secondary" onClick={onShowNote} className="min-h-11 w-full">
            {t("show")}
          </Button>
          <Button variant="tertiary" onClick={onShowAll} className="min-h-11 w-full">
            {t("showAll")}
          </Button>
        </div>
      </section>
    </div>
  );
}
