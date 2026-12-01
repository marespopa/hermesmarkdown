import type { FileMetadata } from "@/app/atoms/metadata";
import { appT } from "@/app/i18n/app-translator";
import type { ContentHit } from "@/app/workers/content-search-protocol";
import { isPrivateContent, isPrivateFrontmatter } from "@/app/utils/note-privacy";
import type { TaskItem } from "@/app/utils/taskExtractor";
import { boardTextForReading } from "@/app/utils/board/board-format";
import { frontmatterList } from "@/app/utils/frontmatter-utils";

// The pure half of the note tools (declared in app/services/note-tool-defs.ts):
// what each one answers, from the vault's index and the text the client read.
// use-note-tools.ts runs them. Private notes (`private: true` or tag) are never
// returned: searching skips them, and reading one says it's private.

export const CHAT_TOOL_NAMES = ["search_notes", "read_note", "list_open_tasks"] as const;
export type ChatToolName = (typeof CHAT_TOOL_NAMES)[number];

export const NOTE_CHAR_LIMIT = 20_000;
export const DEFAULT_SEARCH_LIMIT = 8;

export const noteName = (path: string) => (path.split("/").pop() ?? path).replace(/\.md$/i, "");

const isPrivate = (file: FileMetadata) => isPrivateFrontmatter(file.frontmatter);

/** The notes a tool may look at: not private, not skipped (templates, .hermesmarkdown/). */
export function searchablePaths(meta: Record<string, FileMetadata>, skip: (path: string) => boolean): string[] {
  return Object.values(meta).filter((file) => !skip(file.path) && !isPrivate(file)).map((file) => file.path);
}

const DESCRIPTION_CHAR_LIMIT = 160;

// A note's frontmatter `description`, on one line and capped.
export function noteDescription(file: FileMetadata | undefined): string {
  const value = file?.frontmatter?.description;
  if (typeof value !== "string") return "";
  const text = value.replace(/\s+/g, " ").trim();
  return text.length > DESCRIPTION_CHAR_LIMIT ? `${text.slice(0, DESCRIPTION_CHAR_LIMIT - 1)}…` : text;
}

// Notes whose name, title, aliases, tags or description hold the query, then
// content hits (from the content index, when there is one), one line per
// note, at most `limit`. A note's description follows its line.
export function searchNotesOutput(
  query: string,
  meta: Record<string, FileMetadata>,
  paths: string[],
  hits: ContentHit[] | null,
  limit = DEFAULT_SEARCH_LIMIT,
): string {
  const needle = query.trim().toLowerCase();
  const allowed = new Set(paths);
  const lines = new Map<string, string>();
  for (const path of paths) {
    const file = meta[path];
    const title = typeof file?.frontmatter?.title === "string" ? file.frontmatter.title : "";
    const tags = file?.tags ?? [];
    const aliases = frontmatterList(file?.frontmatter?.aliases);
    const description = noteDescription(file);
    const about = description ? ` — ${description}` : "";
    const matches = (value: string) => value.toLowerCase().includes(needle);
    if ([noteName(path), title, ...aliases, ...tags].some(matches)) {
      lines.set(path, `- [[${noteName(path)}]]${title ? ` (${title})` : ""}: name, alias or tag match${about}`);
    } else if (description && matches(description)) {
      lines.set(path, `- [[${noteName(path)}]]${title ? ` (${title})` : ""}: description match${about}`);
    }
  }
  for (const hit of hits ?? []) {
    if (!allowed.has(hit.path) || lines.has(hit.path)) continue;
    const description = noteDescription(meta[hit.path]);
    lines.set(hit.path, `- [[${noteName(hit.path)}]], line ${hit.line}: ${hit.snippet}${description ? ` — ${description}` : ""}`);
  }
  const shown = [...lines.values()].slice(0, limit);
  if (!shown.length) return `No notes match "${query}".${hits === null ? " (Only note names and tags were searched.)" : ""}`;
  return `${shown.length} note${shown.length === 1 ? "" : "s"} match "${query}":\n${shown.join("\n")}`;
}

// A note's text for read_note, capped, or why it can't be read.
export function readNoteOutput(name: string, file: FileMetadata | null, text: string | null): string {
  if (!file) return `No note named "${name}".`;
  if (isPrivate(file) || (text !== null && isPrivateContent(text))) {
    return `[[${noteName(file.path)}]] is private, so it isn't shared. Ask the user to open it.`;
  }
  if (text === null) return `[[${noteName(file.path)}]] couldn't be read.`;
  const readable = boardTextForReading(text);
  const body = readable.length > NOTE_CHAR_LIMIT ? `${readable.slice(0, NOTE_CHAR_LIMIT)}\n[note continues…]` : readable;
  return `--- NOTE: [[${noteName(file.path)}]] (${file.path}) ---\n${body}\n--- END NOTE ---`;
}

export type TaskView = "all" | "in_progress" | "due_today" | "overdue" | "upcoming";

// list_open_tasks' narrowing, for openTasksBlock.
export function taskFilter({ view = "all", tag, query }: { view?: TaskView; tag?: string; query?: string }) {
  const wantTag = tag?.replace(/^#/, "").toLowerCase();
  const wantText = query?.trim().toLowerCase();
  return (task: TaskItem, today: string) => {
    if (wantTag && !task.tags.includes(wantTag)) return false;
    if (wantText && !task.text.toLowerCase().includes(wantText)) return false;
    if (view === "in_progress") return task.status === "prog";
    if (view === "due_today") return task.dueDate === today;
    if (view === "overdue") return !!task.dueDate && task.dueDate < today;
    if (view === "upcoming") return !!task.dueDate && task.dueDate > today;
    return true;
  };
}

const VIEWS: TaskView[] = ["all", "in_progress", "due_today", "overdue", "upcoming"];

const quoted = (text: string) => `“${text.length > 40 ? `${text.slice(0, 39).trimEnd()}…` : text}”`;

// The quiet line the chat shows for a tool call it ran, in the app's language.
// `detail` is already in it (companionToolActivity's activityDetail) or a count.
export function toolActivity(name: string, input: Record<string, unknown>, detail = ""): string {
  const t = appT("ai");
  let line: string;
  if (name === "search_notes") line = t("tool.searchNotes", { query: quoted(String(input.query ?? "")) });
  else if (name === "read_note") line = t("tool.readNote", { name: String(input.name ?? "") || t("tool.aNote") });
  else if (name === "list_open_tasks") {
    const view = VIEWS.includes(input.view as TaskView) ? (input.view as TaskView) : "all";
    const what = t(`tool.taskViews.${view}`);
    line = input.tag ? t("tool.tasksTagged", { what, tag: String(input.tag).replace(/^#/, "") }) : t("tool.tasks", { what });
  } else line = name;
  return detail ? t("tool.withDetail", { activity: line, detail }) : line;
}
