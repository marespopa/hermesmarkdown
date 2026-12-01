"use client";

import type { Translator } from "@/app/i18n/translator";

// Files page list-view columns beside the name: Date Modified and Kind. Shown
// from `sm` (Date Modified) and `md` (Kind) up; the name column takes the rest.

const DATE_COLUMN = "hidden sm:block w-44 shrink-0 truncate";
const KIND_COLUMN = "hidden md:block w-32 shrink-0 truncate";

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

// "Today at 14:32", "Yesterday at 09:10", else "12 Sep 2026 at 14:32", in
// the app's language (`t`, the `shell` messages) and its date format.
export function formatModified(ms: number | undefined, t: Translator<"shell">, locale: string, now = new Date()): string {
  if (!ms) return "--";
  const date = new Date(ms);
  const time = date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(date, now)) return t("columns.today", { time });
  if (sameDay(date, yesterday)) return t("columns.yesterday", { time });
  const day = date.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
  return t("columns.dateAt", { day, time });
}

// File kinds by extension, each a message (`shell.columns.kinds`).
const KINDS = { md: "md", markdown: "md", txt: "txt", png: "png", jpg: "jpg", jpeg: "jpg", gif: "gif", webp: "webp", svg: "svg", pdf: "pdf" } as const;

export function kindLabel(name: string, t: Translator<"shell">): string {
  const dot = name.lastIndexOf(".");
  if (dot <= 0) return t("columns.document");
  const ext = name.slice(dot + 1).toLowerCase();
  const kind = KINDS[ext as keyof typeof KINDS];
  return kind ? t(`columns.kinds.${kind}`) : t("columns.extFile", { ext: ext.toUpperCase() });
}

export function ListColumns({ modified, kind }: { modified: string; kind: string }) {
  return (
    <>
      <span className={`${DATE_COLUMN} text-fg-muted`}>{modified}</span>
      <span className={`${KIND_COLUMN} text-fg-muted`}>{kind}</span>
    </>
  );
}

// Sticky column titles above the rows; the left padding lines "Name" up
// with a top-level row's name (triangle slot + icon).
export function ListHeader({ t }: { t: Translator<"shell"> }) {
  return (
    <div
      role="row"
      className="sticky top-0 z-20 flex h-7 items-center border-b border-edge-subtle glass-bar pl-4 pr-9 text-ui-caption font-medium text-fg-muted"
    >
      <span className="min-w-0 flex-1 truncate">{t("columns.name")}</span>
      <span className={DATE_COLUMN}>{t("columns.modified")}</span>
      <span className={KIND_COLUMN}>{t("columns.kind")}</span>
    </div>
  );
}
