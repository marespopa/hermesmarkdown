import { undo, redo } from "@codemirror/commands";
import {
  cycleTaskStatusOnCurrentLine,
  indentCurrentSubtree,
  outdentCurrentSubtree,
  setTaskStatusOnCurrentLine,
  toggleBold,
  toggleCheckboxOnLine,
  toggleInlineCode,
  toggleItalic,
  toggleStrikethrough,
} from "../../codemirror/commands";
import { setHeading, toggleCodeBlock, wrapAsLink } from "../../codemirror/format-shortcuts";
import { gotoLine, openSearchPanel } from "@codemirror/search";
import type { Command } from "@/app/components/CommandPalette/CommandPaletteContext";
import { formatShortcut, isMacPlatform, localizeKeys } from "@/app/utils/platform";
import { isPlainTextPath } from "@/app/utils/file-kinds";
import { runFormatCode } from "../../codemirror/format-code-command";
import { runTidyNote } from "../../codemirror/tidy-note-command";
import toast from "react-hot-toast";
import { TEMPLATES } from "../constants";
import { slashText } from "../../codemirror/slash-text";
import type { EditorCommandContext } from "./use-editor-command-context";

export function buildEditorAiCommandGroups(context: EditorCommandContext) {
  const {
    activeEditorView,
    activeFilePath,
    isAiEnabled,
    isAiConfigured,
    runEditorCommand,
    setDocumentCheckOpen,
    setAiBuilderRequest,
    openCompanion,
    requestCompanionAction,
    t,
  } = context;

  const focusAndHistory: Command[] = [
    {
      id: "focus-editor",
      label: t("commands.focusEditor"),
      keywords: "writing surface",
      disabledReason: activeEditorView ? undefined : t("commands.openFileFirst"),
      action: () => activeEditorView?.focus(),
    },
    ...(activeEditorView
      ? [{
          id: "undo-edit",
          label: t("commands.undo"),
          keywords: "undo revert history",
          action: () => undo(activeEditorView),
        }]
      : []),
    ...(activeEditorView
      ? [{
          id: "redo-edit",
          label: t("commands.redo"),
          keywords: "redo history",
          action: () => redo(activeEditorView),
        }]
      : []),
  ];

  const editor: Command[] = [
    { id: "format-bold", label: t("commands.formatBold"), category: "Editor" as const, shortcut: formatShortcut("B"), keywords: "strong markdown", action: () => runEditorCommand(toggleBold) },
    { id: "format-italic", label: t("commands.formatItalic"), category: "Editor" as const, shortcut: formatShortcut("I"), keywords: "emphasis markdown", action: () => runEditorCommand(toggleItalic) },
    { id: "format-strikethrough", label: t("commands.formatStrikethrough"), category: "Editor" as const, shortcut: formatShortcut("X", { shift: true }), keywords: "delete markdown", action: () => runEditorCommand(toggleStrikethrough) },
    { id: "format-inline-code", label: t("commands.formatInlineCode"), category: "Editor" as const, shortcut: formatShortcut("E"), keywords: "code markdown", action: () => runEditorCommand(toggleInlineCode) },
    ...[1, 2, 3, 4, 5, 6].map((level) => ({ id: `format-heading-${level}`, label: t("commands.formatHeading", { level }), category: "Editor" as const, shortcut: formatShortcut(String(level), { alt: true }), keywords: `h${level} title markdown`, action: () => runEditorCommand(setHeading(level)) })),
    { id: "format-link", label: t("commands.formatLink"), category: "Editor" as const, shortcut: formatShortcut("K", { alt: true }), keywords: "url href markdown", action: () => runEditorCommand(wrapAsLink) },
    { id: "format-code-block", label: t("commands.formatCodeBlock"), category: "Editor" as const, shortcut: formatShortcut("C", { alt: true }), keywords: "fence snippet markdown", action: () => runEditorCommand(toggleCodeBlock) },
    { id: "format-code", label: t("commands.formatCode"), category: "Editor" as const, shortcut: isMacPlatform() ? "⇧⌥F" : localizeKeys("Shift+Alt+F"), keywords: "prettier beautify pretty print code block fence json typescript javascript css html yaml", action: () => runEditorCommand((view) => runFormatCode(view, !isPlainTextPath(activeFilePath ?? ""))) },
    { id: "find-in-note", label: t("commands.findReplace"), category: "Editor" as const, shortcut: formatShortcut("F"), keywords: "search replace regex", action: () => runEditorCommand(openSearchPanel) },
    { id: "go-to-line", label: t("commands.goToLine"), category: "Editor" as const, shortcut: formatShortcut("G", { alt: true }), keywords: "jump line number goto", action: () => runEditorCommand(gotoLine) },
    { id: "check-document", label: t("commands.checkDocument"), category: "Editor" as const, keywords: "lint problems broken links missing images skipped headings validate fix", action: () => setDocumentCheckOpen(true) },
    { id: "tidy-note", label: t("commands.tidyNote"), category: "Editor" as const, keywords: "clean up format align tables space headings renumber ordered lists", action: () => runEditorCommand((view) => { if (!runTidyNote(view)) toast(t("commands.nothingToTidy")); }) },
    { id: "indent-subtree", label: t("commands.indent"), category: "Editor" as const, keywords: "nest list task", action: () => runEditorCommand(indentCurrentSubtree) },
    { id: "outdent-subtree", label: t("commands.outdent"), category: "Editor" as const, keywords: "unnest list task", action: () => runEditorCommand(outdentCurrentSubtree) },
    { id: "toggle-checkbox", label: t("commands.toggleCheckbox"), category: "Tasks" as const, keywords: "task done todo", action: () => runEditorCommand(toggleCheckboxOnLine) },
    { id: "cycle-task-status", label: t("commands.cycleTask"), category: "Tasks" as const, shortcut: formatShortcut("Enter"), keywords: "todo progress done", action: () => runEditorCommand(cycleTaskStatusOnCurrentLine) },
    { id: "task-status-prog", label: t("commands.taskStart"), category: "Tasks" as const, keywords: "in progress doing [/]", action: () => runEditorCommand(setTaskStatusOnCurrentLine("prog")) },
    { id: "task-status-hold", label: t("commands.taskHold"), category: "Tasks" as const, keywords: "blocked waiting pause [!]", action: () => runEditorCommand(setTaskStatusOnCurrentLine("hold")) },
    { id: "task-status-cancelled", label: t("commands.taskCancel"), category: "Tasks" as const, keywords: "drop won't do [-]", action: () => runEditorCommand(setTaskStatusOnCurrentLine("cancelled")) },
    { id: "task-status-todo", label: t("commands.taskTodo"), category: "Tasks" as const, keywords: "reopen open [ ]", action: () => runEditorCommand(setTaskStatusOnCurrentLine("todo")) },
  ].map((command) => ({
    ...command,
    disabledReason: !activeEditorView
      ? t("commands.focusFileFirst")
      : (command.id === "check-document" || command.id === "tidy-note") && isPlainTextPath(activeFilePath ?? "")
        ? t("commands.markdownOnly")
        : undefined,
  }));

  // The vault Template and Template field entries are slash-menu only (they
  // need the editor's template picker / a template note); "New note from
  // template…" covers the palette.
  const templates: Command[] = TEMPLATES
    .filter((template) => !template.aiOnly && !template.vaultOnly && !template.templateOnly && !template.saveTemplateOnly)
    .map((template) => ({
      id: `insert-${template.label.toLowerCase().replace(/\s+/g, "-")}`,
      label: t("commands.insert", { name: slashText(template).label }),
      description: slashText(template).description,
      category: "Editor",
      keywords: `template markdown ${template.label}`,
      closeFirst: true,
      disabledReason: activeEditorView ? undefined : t("commands.focusFileFirst"),
      action: () => {
        document.dispatchEvent(new CustomEvent("hermes:insert-template", {
          detail: { label: template.label },
        }));
      },
    }));

  // Ask AI (Ctrl/Cmd+J) opens the AI companion with the note in front and
  // its selection; New AI chat and Summarize AI chat open it and start over
  // or replace the thread with its summary (as /new and /compact). With AI
  // Features off, there are none.
  const noKey = isAiConfigured ? undefined : t("commands.needApiKey");
  const hasSelection = !!activeEditorView && activeEditorView.state.selection.main.from !== activeEditorView.state.selection.main.to;
  const aiMenu: Command[] = !isAiEnabled ? [] : [{
    id: "ai-menu",
    label: t("commands.askAi"),
    description: t("commands.askAiDescription"),
    category: "AI",
    shortcut: formatShortcut("J"),
    keywords: "ai assistant chat prompt ask companion rewrite improve summarize edit",
    disabledReason: noKey,
    action: () => setAiBuilderRequest((value) => value + 1),
  }, {
    id: "ai-rewrite-selection",
    label: t("commands.rewrite"),
    description: t("commands.rewriteDescription"),
    category: "AI",
    keywords: "ai rewrite transform improve selection proposal review",
    disabledReason: noKey ?? (hasSelection ? undefined : t("commands.selectFirst")),
    action: () => openCompanion({
      prompt: "Rewrite the selected text for clarity. Use edit_file to propose the change for review; do not make any direct write.",
      autoSend: true,
    }),
  }, {
    id: "ai-new-chat",
    label: t("commands.newChat"),
    description: t("commands.newChatDescription"),
    category: "AI",
    keywords: "ai companion chat clear reset start over new conversation /new /clear",
    disabledReason: noKey,
    action: () => requestCompanionAction("new"),
  }, {
    id: "ai-compact-chat",
    label: t("commands.summarize"),
    description: t("commands.summarizeDescription"),
    category: "AI",
    keywords: "ai companion chat compact summarize condense shorten conversation context /compact",
    disabledReason: noKey,
    action: () => requestCompanionAction("compact"),
  }];

  return { aiMenu, focusAndHistory, editor, templates };
}
