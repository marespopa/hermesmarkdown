import { appT } from "@/app/i18n/app-translator";
import {
  TEMPLATE_TOKENS,
  expandTemplate,
  extractPromptLabels,
  isBlankToken,
  isValidToken,
  parseTemplateToken,
  type LegacyTemplateToken,
  type TemplateToken,
} from "./template-tokens";

// What a template author sees instead of `{{…}}` syntax: plain names for the
// pills in template notes and for the Add field menu. Built from
// TEMPLATE_TOKENS so it can't drift from the engine.

const PROMPT_PREFIX = "prompt:";

// Date-math units, named by `editor.fields.units` / `unitsPlural`.
const UNIT_NAMES = { d: "d", w: "w", m: "m", y: "y" } as const;

// A token's plain name in the app's language (`editor.fields.tokens`).
function tokenLabel(token: TemplateToken | LegacyTemplateToken): string {
  return appT("editor")(`fields.tokens.${token}`);
}

// `task_1` → "Task 1".
export function humanizeBlank(name: string): string {
  const words = name.replace(/_+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

// A blank's name from what someone typed: "Task 1" → "Task_1".
export function blankName(text: string): string {
  const name = text.trim().replace(/[^\w]+/g, "_").replace(/^_+|_+$/g, "");
  return /^\d/.test(name) ? `_${name}` : name;
}

// The plain name of what's inside `{{…}}`, or null when it's no field.
export function fieldLabel(token: string): string | null {
  const trimmed = token.trim();
  if (trimmed.startsWith(PROMPT_PREFIX)) {
    const question = trimmed.slice(PROMPT_PREFIX.length).trim();
    return question ? appT("editor")("fields.ask", { question }) : null;
  }
  if (isBlankToken(trimmed)) return appT("editor")("fields.fillIn", { name: humanizeBlank(parseTemplateToken(trimmed)!.name) });
  if (!isValidToken(trimmed)) return null;
  const { name, offset, format } = parseTemplateToken(trimmed)!;
  const t = appT("editor");
  let label = tokenLabel(name as TemplateToken | LegacyTemplateToken);
  const shift = (base: string, amount: number, unit: keyof typeof UNIT_NAMES) =>
    t("fields.offset", { label: base, sign: amount > 0 ? "+" : "−", count: Math.abs(amount), unit: t(`fields.units.${unit}`), units: t(`fields.unitsPlural.${unit}`) });
  if (offset && name !== "date") {
    label = shift(label, offset.amount, offset.unit);
  } else if (offset) {
    const { amount, unit } = offset;
    label = amount === 1 && unit === "d" ? t("fields.tomorrow")
      : amount === -1 && unit === "d" ? t("fields.yesterday")
      : shift(t("fields.date"), amount, unit);
  }
  return format ? t("fields.withFormat", { label, format }) : label;
}

export interface TemplateFieldOption {
  /** Plain name, shown in the menu. */
  label: string;
  /** Token name, also matched against what's typed after `{{`. */
  token: string;
  /** The whole token, braces included; empty for `ask`. */
  insert: string;
  /** Short hint: a live example value, else the description. */
  detail: string;
  /** What the field does. */
  info: string;
  /** The name comes from a dialog: a question, or a blank's name. */
  ask?: "question" | "blank";
}

// Questions the doc already asks first (so reusing one is a pick away), then
// a new question, then every built-in token with today's value as its example.
export function templateFieldOptions(doc: string, now: Date): TemplateFieldOption[] {
  const ctx = { now, title: "", clipboard: "", prompts: {} };
  const reused = extractPromptLabels(doc).map((question) => ({
    label: appT("editor")("fields.ask", { question }),
    token: `${PROMPT_PREFIX}${question}`,
    insert: `{{${PROMPT_PREFIX}${question}}}`,
    detail: appT("editor")("fields.sameAnswer"),
    info: appT("editor")("fields.reuse", { question }),
  }));
  const tokens = TEMPLATE_TOKENS.map((token) => {
    const insert = `{{${token}}}`;
    const example = expandTemplate(insert, ctx).text;
    const hasExample = example !== "" && example !== insert;
    return {
      label: tokenLabel(token),
      token,
      insert,
      detail: hasExample ? example : appT("editor")(`fields.descriptions.${token}`),
      info: appT("editor")(`fields.descriptions.${token}`),
    };
  });
  return [
    ...reused,
    {
      label: appT("editor")("fields.askNew"),
      token: PROMPT_PREFIX,
      insert: "",
      detail: appT("editor")("fields.askDetail"),
      info: appT("editor")("fields.askInfo"),
      ask: "question" as const,
    },
    {
      label: "Blank to fill in…",
      token: "blank",
      insert: "",
      detail: "Tab jumps to it",
      info: "Stays in the new file as a highlighted blank; Tab jumps between blanks.",
      ask: "blank" as const,
    },
    ...tokens,
    ...datePresets().map(({ label, token, info }) => ({
      label,
      token,
      insert: `{{${token}}}`,
      detail: expandTemplate(`{{${token}}}`, ctx).text,
      info,
    })),
  ];
}

// Common date math and formats, offered after the tokens, in the app's language.
function datePresets() {
  const t = appT("editor");
  const dateMath = t("fields.dateMathInfo");
  return [
    { label: t("fields.tomorrow"), token: "date+1d", info: dateMath },
    { label: t("fields.yesterday"), token: "date-1d", info: dateMath },
    { label: t("fields.longDate"), token: "date:dddd, D MMMM YYYY", info: t("fields.longDateInfo") },
    { label: t("fields.weekName"), token: "date:GGGG-[W]ww", info: t("fields.weekNameInfo") },
  ];
}

// Options matching what's typed after `{{`: a token-name prefix, a word in
// the plain name, or the start of the plain name ("day name").
export function matchFieldOptions(options: TemplateFieldOption[], query: string): TemplateFieldOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return options;
  return options.filter((option) =>
    option.token.toLowerCase().startsWith(q) ||
    option.label.toLowerCase().startsWith(q) ||
    option.label.toLowerCase().split(/[^a-z0-9']+/).some((word) => word.startsWith(q)),
  );
}
