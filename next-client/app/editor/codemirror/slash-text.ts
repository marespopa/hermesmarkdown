import { appT } from "@/app/i18n/app-translator";

// The slash menu's entries (BLOCK_COMMANDS, TEMPLATES) keep their English
// `label` as their identity (ids, events, the palette's Insert commands);
// what they show is looked up here, in the app's language
// (`editor.cm.slash.items.<key>`).
const KEYS = {
  "Text": "text",
  "Heading 1": "h1",
  "Heading 2": "h2",
  "Heading 3": "h3",
  "Bulleted list": "bullet",
  "Numbered list": "numbered",
  "To-do list": "todo",
  "Quote": "quote",
  "Divider": "divider",
  "Link": "link",
  "WikiLink": "wikiLink",
  "Date": "date",
  "Task": "task",
  "Calculator": "calculator",
  "Table": "table",
  "Code": "code",
  "Board": "board",
  "Embed file": "embed",
  "Mermaid": "mermaid",
  "Emoji": "emoji",
  "Callout": "callout",
  "Collapse": "collapse",
  "Template": "template",
  "Template field": "templateField",
  "Save as template": "saveAsTemplate",
  "Ask AI": "askAi",
  "Frontmatter": "frontmatter",
  "Privacy: mark as private": "markPrivate",
  "Privacy: mark as public": "markPublic",
} as const;

type SlashKey = (typeof KEYS)[keyof typeof KEYS];

/** An entry's label and description in the app's language (as given when it has no message). */
export function slashText(entry: { label: string; description?: string }): { label: string; description: string } {
  const key = (KEYS as Record<string, SlashKey | undefined>)[entry.label];
  if (!key) return { label: entry.label, description: entry.description ?? "" };
  const t = appT("editor");
  return { label: t(`cm.slash.items.${key}.label`), description: t(`cm.slash.items.${key}.description`) };
}
