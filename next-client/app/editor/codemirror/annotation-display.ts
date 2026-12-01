import { Range } from "@codemirror/state";
import { appT } from "@/app/i18n/app-translator";
import { Decoration, DecorationSet, EditorView, ViewPlugin, ViewUpdate } from "@codemirror/view";
import {
  REGEX_DATE_DOTTED,
  REGEX_DATE_DONE,
  REGEX_DATE_DUE,
  REGEX_DATE_ISO,
  REGEX_DATE_SLASHED,
  REGEX_DATE_STARTED,
  REGEX_DATE_WIKI,
} from "../components/regex";
import { REGEX_TASK_PRIORITY, type TaskPriority } from "@/app/utils/taskExtractor";
import { collectLinkDisplayMatches } from "./link-display";
import { collectInVisibleLines } from "./visible-lines";

type DateKind = "iso" | "slashed" | "dotted" | "wiki" | "due" | "started" | "done";

// Date stamps named by `editor.cm.stamp.<kind>`.
const STAMP_KINDS = new Set<DateKind>(["due", "started", "done"]);

export interface AnnotationDisplayMatch {
  from: number;
  to: number;
  raw: string;
  label: string;
  type: "date" | "priority";
  kind: DateKind | TaskPriority;
}

function isValidDate(value: string, kind: DateKind): boolean {
  let year: number;
  let month: number;
  let day: number;

  if (kind === "slashed") {
    [month, day, year] = value.split("/").map(Number);
  } else if (kind === "dotted") {
    [day, month, year] = value.split(".").map(Number);
  } else {
    // Only the date part of an ISO datetime is checked.
    [year, month, day] = value.slice(0, 10).split("-").map(Number);
  }

  const parsed = new Date(year, month - 1, day);
  return parsed.getFullYear() === year
    && parsed.getMonth() === month - 1
    && parsed.getDate() === day;
}

function overlaps(matches: AnnotationDisplayMatch[], from: number, to: number) {
  return matches.some((match) => from < match.to && to > match.from);
}

export function collectAnnotationDisplayMatches(doc: string): AnnotationDisplayMatch[] {
  const matches: AnnotationDisplayMatch[] = [];

  const addDate = (regex: RegExp, kind: DateKind, unwrap: (raw: string) => string = (raw) => raw) => {
    for (const match of doc.matchAll(regex)) {
      const from = match.index;
      const to = from + match[0].length;
      const value = unwrap(match[0]);
      if (overlaps(matches, from, to) || !isValidDate(value, kind)) continue;
      matches.push({
        from,
        to,
        raw: match[0],
        label: STAMP_KINDS.has(kind) ? appT("editor")(`cm.stamp.${kind as "due" | "started" | "done"}`, { date: value }) : value,
        type: "date",
        kind,
      });
    }
  };

  addDate(REGEX_DATE_DUE, "due", (raw) => raw.slice(5, -1));
  addDate(REGEX_DATE_STARTED, "started", (raw) => raw.slice(9, -1));
  addDate(REGEX_DATE_DONE, "done", (raw) => raw.slice(6, -1));
  addDate(REGEX_DATE_WIKI, "wiki", (raw) => raw.slice(2, -2));
  addDate(REGEX_DATE_ISO, "iso");
  addDate(REGEX_DATE_SLASHED, "slashed");
  addDate(REGEX_DATE_DOTTED, "dotted");

  const priorityRegex = new RegExp(REGEX_TASK_PRIORITY.source, "gi");
  for (const match of doc.matchAll(priorityRegex)) {
    const from = match.index;
    const priority = match[1].toLowerCase() as TaskPriority;
    matches.push({
      from,
      to: from + match[0].length,
      raw: match[0],
      label: appT("editor")(`cm.priority.${priority}`),
      type: "priority",
      kind: priority,
    });
  }

  const linkRanges = collectLinkDisplayMatches(doc);
  return matches
    .filter((match) => !linkRanges.some((link) => match.from < link.to && match.to > link.from))
    .sort((a, b) => a.from - b.from);
}

function annotationClassName(match: AnnotationDisplayMatch): string {
  return match.type === "date"
    ? `cm-annotation-display cm-date-display cm-date-display-${match.kind}`
    : `cm-annotation-display cm-priority-display cm-priority-display-${match.kind}`;
}

export function buildAnnotationDisplayDecorations(view: EditorView): DecorationSet {
  const ranges: Range<Decoration>[] = [];

  // Dates and priorities never cross a line, so only the lines on screen
  // are matched.
  for (const match of collectInVisibleLines(view, collectAnnotationDisplayMatches)) {
    const visible = view.visibleRanges.some((range) => range.from <= match.from && match.to <= range.to);
    if (!visible) continue;
    // The raw text styled as a chip, never swapped for a label widget: swapping
    // as the caret passes would re-lay out the line each time.
    ranges.push(Decoration.mark({ class: `${annotationClassName(match)} cm-chip-editing` }).range(match.from, match.to));
  }

  return Decoration.set(ranges, true);
}

export const annotationDisplayPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = buildAnnotationDisplayDecorations(view);
    }

    update(update: ViewUpdate) {
      if (update.docChanged || update.viewportChanged) {
        this.decorations = buildAnnotationDisplayDecorations(update.view);
      }
    }
  },
  { decorations: (value) => value.decorations },
);
