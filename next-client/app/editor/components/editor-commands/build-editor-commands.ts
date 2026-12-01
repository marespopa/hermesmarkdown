import type { Command } from "@/app/components/CommandPalette/CommandPaletteContext";
import { englishEditor, withEnglishLabel } from "@/app/i18n/english";
import { buildDocumentVaultCommandGroups } from "./document-vault-commands";
import { buildEditorAiCommandGroups } from "./editor-ai-commands";
import type { EditorCommandContext } from "./use-editor-command-context";
import { buildWorkspaceTaskViewCommandGroups } from "./workspace-task-view-commands";
import { buildPrivacyCommands } from "./privacy-commands";
import { buildVaultStorageCommands } from "./vault-storage-commands";

// In a translated app each command also matches its English name: the same
// commands built with the English words give each id's English label, added
// to its keywords (subcommands too).
export function buildEditorCommands(context: EditorCommandContext): Command[] {
  const commands = buildCommandList(context);
  if (context.locale === "en") return commands;
  const english = new Map<string, string>();
  const collect = (list: Command[]) => list.forEach((command) => {
    english.set(command.id, command.label);
    if (command.subcommands) collect(command.subcommands);
  });
  collect(buildCommandList({ ...context, t: englishEditor as unknown as EditorCommandContext["t"] }));
  return withEnglishNames(commands, english);
}

function withEnglishNames(commands: Command[], english: Map<string, string>): Command[] {
  return commands.map((command) => {
    const name = english.get(command.id);
    const keywords = Array.isArray(command.keywords) ? command.keywords.join(" ") : command.keywords ?? "";
    return {
      ...command,
      keywords: name ? withEnglishLabel(keywords, command.label, name) : command.keywords,
      subcommands: command.subcommands && withEnglishNames(command.subcommands, english),
    };
  });
}

function buildCommandList(context: EditorCommandContext): Command[] {
  const documentVault = buildDocumentVaultCommandGroups(context);
  const editorAi = buildEditorAiCommandGroups(context);
  const workspaceTasksViews = buildWorkspaceTaskViewCommandGroups(context);
  const vaultStorage = buildVaultStorageCommands(context);

  return [
    ...documentVault.lifecycle,
    ...workspaceTasksViews.panels,
    ...documentVault.fileOperations,
    ...workspaceTasksViews.tabsClosure,
    ...workspaceTasksViews.preferencesAndNavigation,
    ...buildPrivacyCommands(context),
    ...documentVault.vaultActions,
    ...vaultStorage,
    ...editorAi.aiMenu,
    ...editorAi.focusAndHistory,
    ...workspaceTasksViews.tabClosure,
    ...editorAi.editor,
    ...editorAi.templates,
    ...workspaceTasksViews.workspaceTasksAndViews,
  ];
}
