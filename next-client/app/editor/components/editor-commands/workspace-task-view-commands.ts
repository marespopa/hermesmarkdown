import type { Command } from "@/app/components/CommandPalette/CommandPaletteContext";
import { pageShortcutFor } from "@/app/components/CommandPalette/page-shortcuts";
import { openTokenCostDialog } from "../../utils/open-helper-dialogs";
import type { EditorCommandContext } from "./use-editor-command-context";

export function buildWorkspaceTaskViewCommandGroups(context: EditorCommandContext) {
  const {
    activeFilePath,
    activeLeaf,
    closeTab,
    closeTabWithAutosave,
    indexVaultTags,
    onOpenTasks,
    onOpenTemplates,
    scanVault,
    setActiveFilePath,
    setShowHiddenFiles,
    setTaskSearchQuery,
    setTasksGroupBy,
    setTaskTagFilter,
    setTaskView,
    showHiddenFiles,
    vaultHandle,
    t,
  } = context;

  // t("commands.showFiles") is registered once, by the palette itself (every route).
  const panels: Command[] = [
    {
      id: "open-tasks-panel",
      label: t("commands.openTasks"),
      opens: "page",
      keywords: "tasks todos checklist",
      shortcut: pageShortcutFor("open-tasks-panel"),
      action: onOpenTasks,
    },
    {
      id: "open-templates",
      label: t("commands.openTemplates"),
      opens: "page",
      keywords: "templates new template wizard examples meeting project manage",
      shortcut: pageShortcutFor("open-templates"),
      action: onOpenTemplates,
    },
    {
      id: "token-cost",
      label: t("commands.tokenCost"),
      keywords: "tokens count price cost ai gpt claude gemini llm calculator note",
      action: openTokenCostDialog,
    },
  ];

  const tabsClosure: Command[] = [
    ...(activeLeaf && activeLeaf.openFilePaths.length > 1
      ? [{
          id: "close-other-tabs",
          label: t("commands.closeOtherTabs"),
          keywords: "close tabs files",
          action: () => {
            for (const path of activeLeaf.openFilePaths) {
              if (path !== activeFilePath) void closeTabWithAutosave(path);
            }
          },
        }]
      : []),
  ];

  // Theme, Settings, keyboard shortcuts, word wrap, line numbers and Focus
  // are app-wide: AppCommands and SettingsCommands register them.
  const preferencesAndNavigation: Command[] = [
    {
      id: "toggle-hidden-files",
      label: showHiddenFiles ? t("commands.hiddenFilesOff") : t("commands.hiddenFilesOn"),
      keywords: "toggle hidden dotfiles skills files tree reveal show hide",
      action: () => {
        const next = !showHiddenFiles;
        setShowHiddenFiles(next);
        if (!vaultHandle) return;
        scanVault(vaultHandle as any, next);
        indexVaultTags?.(vaultHandle as any, next);
      },
    },
  ];

  const tabClosure: Command[] = [
    ...(activeLeaf?.activeFilePath
      ? [{
          id: "close-current-tab",
          label: t("commands.closeCurrentTab"),
          keywords: "close note file",
          action: () => closeTab({ paneId: activeLeaf.id, filePath: activeLeaf.activeFilePath! }),
        }]
      : []),
    ...(activeLeaf && activeLeaf.openFilePaths.length > 0
      ? [{
          id: "close-all-tabs",
          label: t("commands.closeAllTabs"),
          keywords: "close all notes files",
          action: () => {
            activeLeaf.openFilePaths.forEach((filePath) =>
              closeTab({ paneId: activeLeaf.id, filePath }),
            );
          },
        }]
      : []),
  ];

  const activeTabIndex = activeLeaf?.activeFilePath
    ? activeLeaf.openFilePaths.indexOf(activeLeaf.activeFilePath)
    : -1;
  const workspaceTasksAndViews: Command[] = [
    {
      id: "next-tab",
      label: t("commands.nextTab"),
      category: "Workspace",
      keywords: "switch file",
      disabledReason: activeLeaf && activeLeaf.openFilePaths.length > 1 ? undefined : t("commands.noOtherTab"),
      action: () => {
        if (!activeLeaf || activeTabIndex < 0) return;
        setActiveFilePath(activeLeaf.openFilePaths[(activeTabIndex + 1) % activeLeaf.openFilePaths.length]);
      },
    },
    {
      id: "previous-tab",
      label: t("commands.previousTab"),
      category: "Workspace",
      keywords: "switch file",
      disabledReason: activeLeaf && activeLeaf.openFilePaths.length > 1 ? undefined : t("commands.noOtherTab"),
      action: () => {
        if (!activeLeaf || activeTabIndex < 0) return;
        setActiveFilePath(activeLeaf.openFilePaths[(activeTabIndex - 1 + activeLeaf.openFilePaths.length) % activeLeaf.openFilePaths.length]);
      },
    },
    {
      id: "tasks-group-status",
      label: t("commands.tasksGroupStatus"),
      category: "Tasks",
      keywords: "todo organize",
      action: () => {
        setTasksGroupBy("status");
        setTaskView("all");
        onOpenTasks();
      },
    },
    {
      id: "tasks-group-file",
      label: t("commands.tasksGroupFile"),
      category: "Tasks",
      keywords: "todo organize note",
      action: () => {
        setTasksGroupBy("file");
        setTaskView("all");
        onOpenTasks();
      },
    },
    {
      id: "tasks-clear-filters",
      label: t("commands.tasksClearFilters"),
      category: "Tasks",
      keywords: "reset search tag",
      action: () => {
        setTaskSearchQuery("");
        setTaskTagFilter([]);
        onOpenTasks();
      },
    },
    ...([
      ["board", "kanban columns status"],
      ["now", "in progress up next focus"],
      ["today", "due today overdue"],
      ["upcoming", "due later scheduled"],
      ["all", "every task status note"],
    ] as const).map(([view, keywords]) => ({
      id: `tasks-view-${view}`,
      label: t("commands.tasksShow", { view: t(`commands.views.${view}`) }),
      category: "Tasks" as const,
      keywords: `todo list ${keywords}`,
      action: () => {
        setTaskView(view);
        onOpenTasks();
      },
    })),
  ];

  return {
    panels,
    tabsClosure,
    preferencesAndNavigation,
    tabClosure,
    workspaceTasksAndViews,
  };
}
