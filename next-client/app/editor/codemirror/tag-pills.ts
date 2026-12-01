import { EditorSelection, Range, type Text } from "@codemirror/state";
import { appT } from "@/app/i18n/app-translator";
import { Decoration, DecorationSet, EditorView, ViewPlugin, ViewUpdate, WidgetType } from "@codemirror/view";
import { syntaxTree } from "@codemirror/language";
import { REGEX_CODE_INLINE, REGEX_HASHTAG, REGEX_MENTION } from "../components/regex";
import { tagKind, tagPillClass } from "@/app/components/TagPill";
import { collectInVisibleLines } from "./visible-lines";

export interface TagMatch {
  from: number;
  to: number;
  text: string;
  tagName: string;
  kind: "workflow" | "custom";
  /** An `@Name`: shown as a tag pill (the same look) but not a tag. */
  mention?: boolean;
}

export interface FrontmatterTagList {
  from: number;
  to: number;
  tags: TagMatch[];
}

function parseTagName(value: string): string | null {
  const cleaned = value.trim().replace(/^['"]|['"]$/g, "").replace(/^#/, "");
  if (!cleaned || !/^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/.test(cleaned)) return null;
  return cleaned.toLowerCase();
}

export function tagPillClassName(kind: TagMatch["kind"]): string {
  return `${tagPillClass(kind)} cm-tag-pill cm-tag-pill-${kind}`;
}

export function buildTagMatch(rawText: string, from: number, to: number): TagMatch | null {
  const tagName = parseTagName(rawText);
  if (!tagName) return null;
  const kind: TagMatch["kind"] = tagKind(tagName);

  return {
    from,
    to,
    text: `#${tagName}`,
    tagName,
    kind,
  };
}

function collectFrontmatterTagMatchesForLine(line: string, lineStart: number): TagMatch[] {
  const matches: TagMatch[] = [];
  const tagsLine = line.match(/^\s*tags\s*:\s*(.*)$/);
  if (!tagsLine) return matches;

  const value = tagsLine[1];
  const valueStart = lineStart + tagsLine[0].indexOf(value);
  const listText = value.trim();
  if (!listText) return matches;

  const tokenPattern = /(?:^|[[,\s])(?:['"])?([A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*)(?:['"])?(?=$|[\],\s])/g;
  let tokenMatch: RegExpExecArray | null;
  while ((tokenMatch = tokenPattern.exec(value)) !== null) {
    const token = tokenMatch[1];
    if (!token) continue;
    const start = valueStart + tokenMatch.index + tokenMatch[0].indexOf(token);
    const end = start + token.length;
    const built = buildTagMatch(token, start, end);
    if (built) matches.push(built);
  }

  return matches;
}

function frontmatterTagListForLine(line: string, lineStart: number): FrontmatterTagList | null {
  const tagsLine = line.match(/^\s*tags\s*:\s*(.*)$/);
  if (!tagsLine) return null;

  const value = tagsLine[1];
  const valueStart = lineStart + tagsLine[0].indexOf(value);
  const listText = value.trim();
  if (!listText) return null;
  const tags = collectFrontmatterTagMatchesForLine(line, lineStart);
  if (listText !== "[]" && !tags.length) return null;

  const from = valueStart + value.indexOf(listText);
  return {
    from,
    to: from + listText.length,
    tags,
  };
}

export function collectFrontmatterTagLists(doc: string): FrontmatterTagList[] {
  const lists: FrontmatterTagList[] = [];
  const lines = doc.split("\n");
  let lineStart = 0;
  let inFrontmatter = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (i === 0 && /^---\s*$/.test(line)) {
      inFrontmatter = true;
    } else if (inFrontmatter && /^---\s*$/.test(line)) {
      inFrontmatter = false;
    } else if (inFrontmatter) {
      const list = frontmatterTagListForLine(line, lineStart);
      if (list) lists.push(list);
    }
    lineStart += line.length + 1;
  }

  return lists;
}

// `detectFrontmatter`: whether a `---` first line opens frontmatter, as at the
// top of a note; off for a stretch of lines from further down.
export function collectTagMatches(doc: string, detectFrontmatter = true): TagMatch[] {
  const matches: TagMatch[] = [];
  const lines = doc.split("\n");
  let inFrontmatter = false;
  // Inside a block-style `tags:` list (`- a` items on the lines below).
  let inTagsBlock = false;
  // A running offset: summing every earlier line's length for each line
  // made this quadratic, on every keystroke and caret move.
  let nextLineStart = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const lineStart = nextLineStart;
    nextLineStart += line.length + 1;

    if (i === 0 && detectFrontmatter && /^---\s*$/.test(line)) {
      inFrontmatter = true;
      continue;
    }
    if (inFrontmatter && /^---\s*$/.test(line)) {
      inFrontmatter = false;
      continue;
    }

    if (inFrontmatter) {
      const item = inTagsBlock ? line.match(/^(\s*-\s+)(\S.*?)\s*$/) : null;
      if (item) {
        const from = lineStart + item[1].length;
        const built = buildTagMatch(item[2], from, from + item[2].length);
        if (built) matches.push(built);
        continue;
      }
      inTagsBlock = /^\s*tags\s*:\s*$/.test(line);
      matches.push(...collectFrontmatterTagMatchesForLine(line, lineStart));
    }

    for (const match of line.matchAll(REGEX_HASHTAG)) {
      const whitespace = match[1] ?? "";
      const fullTag = match[2];
      const tagStart = lineStart + match.index! + whitespace.length;
      const tagEnd = tagStart + fullTag.length;
      const tagName = fullTag.slice(1).toLowerCase();
      matches.push({
        from: tagStart,
        to: tagEnd,
        text: fullTag,
        tagName,
        kind: tagKind(tagName),
      });
    }

    // `@Name` takes the tag pill's look. Not in frontmatter, and not inside
    // inline code (blanked to keep the offsets); fenced code is left out by
    // the caller, which has the syntax tree.
    if (!inFrontmatter && line.includes("@")) {
      const readable = line.replace(REGEX_CODE_INLINE, (span) => " ".repeat(span.length));
      for (const match of readable.matchAll(REGEX_MENTION)) {
        const from = lineStart + match.index! + match[1].length;
        matches.push({ from, to: from + match[2].length, text: match[2], tagName: match[2].slice(1).toLowerCase(), kind: "custom", mention: true });
      }
    }
  }

  return matches;
}

// Whether `pos` is in a code block or span, by the syntax tree.
function inCode(view: EditorView, pos: number): boolean {
  let node: ReturnType<ReturnType<typeof syntaxTree>["resolveInner"]> | null = syntaxTree(view.state).resolveInner(pos, 1);
  while (node) {
    if (node.name.includes("Code")) return true;
    node = node.parent;
  }
  return false;
}

export function selectionTouchesTag(selection: EditorSelection, from: number, to: number) {
  return selection.ranges.some((range) => range.to >= from && range.from <= to);
}

class TagPillWidget extends WidgetType {
  constructor(private readonly match: TagMatch) {
    super();
  }

  eq(other: TagPillWidget) {
    return other.match.from === this.match.from && other.match.to === this.match.to && other.match.text === this.match.text;
  }

  toDOM(view: EditorView) {
    const node = document.createElement("span");
    node.textContent = this.match.text;
    node.className = tagPillClassName(this.match.kind);
    node.setAttribute("aria-label", appT("editor")(this.match.mention ? "cm.tag.mention" : "cm.tag.tag", { text: this.match.text }));
    node.title = this.match.text;

    node.addEventListener("mousedown", (event) => {
      event.preventDefault();
      view.dispatch({
        selection: { anchor: this.match.from, head: this.match.from },
        userEvent: "select.tag-pill",
      });
      view.focus();
    }, true);

    return node;
  }

  ignoreEvent() {
    return false;
  }
}

class FrontmatterTagListWidget extends WidgetType {
  constructor(private readonly list: FrontmatterTagList) {
    super();
  }

  eq(other: FrontmatterTagListWidget) {
    return other.list.from === this.list.from
      && other.list.to === this.list.to
      && other.list.tags.map((tag) => tag.text).join("\0") === this.list.tags.map((tag) => tag.text).join("\0");
  }

  toDOM() {
    const node = document.createElement("span");
    node.className = "cm-frontmatter-tag-list";

    if (!this.list.tags.length) {
      const empty = document.createElement("span");
      empty.className = "cm-frontmatter-tag-list-empty";
      empty.textContent = appT("editor")("cm.tag.none");
      node.appendChild(empty);
      node.setAttribute("aria-label", appT("editor")("cm.tag.none"));
      return node;
    }

    for (const tag of this.list.tags) {
      const pill = document.createElement("span");
      pill.textContent = tag.text;
      pill.className = tagPillClassName(tag.kind);
      node.appendChild(pill);
    }
    node.setAttribute("aria-label", appT("editor")("cm.tag.list", { tags: this.list.tags.map((tag) => tag.text).join(", ") }));
    return node;
  }

  ignoreEvent() {
    return false;
  }
}

// Where the frontmatter block ends (its closing `---`), or 0 without one;
// read from the top only as far as the block goes.
function frontmatterEnd(doc: Text): number {
  if (doc.lines < 3 || !/^---\s*$/.test(doc.line(1).text)) return 0;
  for (let n = 2; n <= doc.lines; n++) {
    if (/^---\s*$/.test(doc.line(n).text)) return doc.line(n).to;
  }
  return 0;
}

// Only what's on screen is matched, as tags never cross a line: the
// frontmatter block (which needs its fences) when it shows, and the visible
// lines below it. Runs on every keystroke and caret move.
export function buildTagPillDecorations(view: EditorView): DecorationSet {
  const ranges: Range<Decoration>[] = [];
  const selection = view.state.selection;
  const fmEnd = frontmatterEnd(view.state.doc);
  const fmText = fmEnd > 0 && view.visibleRanges.some((range) => range.from <= fmEnd) ? view.state.doc.sliceString(0, fmEnd) : "";
  const frontmatterLists = fmText ? collectFrontmatterTagLists(fmText) : [];
  const tagMatches = [
    ...(fmText ? collectTagMatches(fmText) : []),
    ...collectInVisibleLines(view, (text) => collectTagMatches(text, false)).filter((match) => match.from > fmEnd),
  ];

  for (const list of frontmatterLists) {
    const visible = view.visibleRanges.some((range) => range.from <= list.from && list.to <= range.to);
    if (!visible || selectionTouchesTag(selection, list.from, list.to)) continue;
    ranges.push(Decoration.replace({
      widget: new FrontmatterTagListWidget(list),
      side: 1,
    }).range(list.from, list.to));
  }

  for (const match of tagMatches) {
    if (frontmatterLists.some((list) => list.from <= match.from && match.to <= list.to)) continue;
    const visible = view.visibleRanges.some((range) => range.from <= match.from && match.to <= range.to);
    if (!visible) continue;
    if (match.mention && inCode(view, match.from)) continue;
    // Being edited: the same pill, laid out as text, so the line doesn't shift.
    if (selectionTouchesTag(selection, match.from, match.to)) {
      ranges.push(Decoration.mark({ class: `${tagPillClassName(match.kind)} cm-chip-editing` }).range(match.from, match.to));
      continue;
    }
    ranges.push(Decoration.replace({ widget: new TagPillWidget(match), side: 1 }).range(match.from, match.to));
  }

  return Decoration.set(ranges, true);
}

export const tagPillPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = buildTagPillDecorations(view);
    }

    update(update: ViewUpdate) {
      if (update.docChanged || update.selectionSet || update.viewportChanged) {
        this.decorations = buildTagPillDecorations(update.view);
      }
    }
  },
  { decorations: (value) => value.decorations },
);
