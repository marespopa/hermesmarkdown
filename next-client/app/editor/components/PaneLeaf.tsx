"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { PanelLeaf } from "@/app/types/workspace";
import ImageViewer from "./ImageViewer";
import PdfViewerLoader from "./PdfViewerLoader";
import MarkdownEditor from "./MarkdownEditor";
import PrivateNoteGate from "./PrivateNoteGate";
import TabContextMenu from "./TabContextMenu";
import { useAtom } from "jotai";
import { atom_fileContent, atom_openNoteDirty, atom_openNoteFileName, atom_saveStatus } from "@/app/atoms/atoms";
import { atom_showFolderInFiles, atom_vaultHandle, atom_vaultName } from "@/app/atoms/vault-atoms";
import { atom_materializedDraftPath, atom_openNotesHydrated } from "@/app/atoms/file-atoms";
import { HiOutlineSave } from "react-icons/hi";
import { formatShortcut } from "@/app/utils/platform";
import BoardViewLoader from "./board/BoardViewLoader";
import { isBoard } from "@/app/utils/board/is-board";
import { atom_boardMarkdownPaths, atom_toggleBoardMarkdown } from "@/app/atoms/board-atoms";
import PaneTitle from "./PaneTitle";
import FolderPopover from "./FolderPopover";
import { PANE_TOP_ROOM } from "./pane-header-classes";
import type { SaveState } from "./save-state";
import { useFileSystem } from "@/app/hooks/use-file-system";
import { useDialog } from "@/app/hooks/use-dialog";
import { useAtomValue, useSetAtom, useStore } from "jotai";
import { atom_busyPaths, busyEntry } from "@/app/atoms/busy-path-atoms";
import { withBusyPaths } from "@/app/hooks/file-system/busy-paths";
import useIsMobileChrome from "@/app/hooks/use-mobile-chrome";
import { useNoteMenuItems } from "../hooks/use-note-menu-items";
import { useVaultMenuItems } from "../hooks/use-vault-menu-items";
import { useFolderCreateActions } from "../hooks/use-folder-create-actions";
import PaneEmptyState from "./PaneEmptyState";
import { EDITOR_CORNER_WIDTH } from "./SearchPill";
import { atom_liveHandles } from "@/app/atoms/file-atoms";
import { atom_autosaveMode, atom_saveRequested, AUTOSAVE_DELAY, atom_sidebarOpen, atom_openingFilePath, atom_fullWidth } from "@/app/atoms/ui-atoms";
import { NoteSheetSkeleton } from "./EditorSkeleton";
import { isImagePath, isPdfPath } from "@/app/utils/file-kinds";

interface PaneLeafProps {
  leaf: PanelLeaf;
}

// How long past autosave's delay an unsaved note waits before its dot shows.
const AUTOSAVE_GRACE = 1000;

export default function PaneLeaf({ leaf }: PaneLeafProps) {
  const t = useTranslations("editor.pane");
  const saveStatus = useAtomValue(atom_saveStatus);
  const isMobileChrome = useIsMobileChrome();

  const { openOrCreateLink, openFileLink, renameFile, openFile, closeVault } = useFileSystem();
  const dialog = useDialog();
  const hasVault = !!useAtomValue(atom_vaultHandle);
  const vaultName = useAtomValue(atom_vaultName) ?? t("vault");
  const showFolderInFiles = useSetAtom(atom_showFolderInFiles);
  // The breadcrumb's folder popover: which folder, under which crumb.
  const [folderMenu, setFolderMenu] = React.useState<{ folder: string; anchor: DOMRect } | null>(null);
  const filePath = leaf.activeFilePath || "draft";
  const [content, setContent] = useAtom(atom_fileContent(filePath));
  // A board (see board/) shows as a canvas unless opened as Markdown.
  const boardMarkdownPaths = useAtomValue(atom_boardMarkdownPaths);
  const toggleBoardMarkdown = useSetAtom(atom_toggleBoardMarkdown);
  const isBoardFile = React.useMemo(() => isBoard(filePath, content), [filePath, content]);
  const showBoard = isBoardFile && !boardMarkdownPaths.has(filePath);

  // The editor remounts on every tab switch, except when the draft was just
  // saved as a file: that keeps the caret, scroll and undo history.
  const materializedDraftPath = useAtomValue(atom_materializedDraftPath);
  const editorKeyRef = React.useRef({ path: filePath, key: filePath, generation: 0 });
  if (editorKeyRef.current.path !== filePath) {
    const previous = editorKeyRef.current;
    const keepEditor = previous.path === "draft" && filePath === materializedDraftPath;
    const generation = previous.generation + 1;
    editorKeyRef.current = { path: filePath, key: keepEditor ? previous.key : `${filePath}#${generation}`, generation };
  }

  const noteMenuItems = useNoteMenuItems(leaf);

  // The folder popover's New File / New Folder.
  const { newNoteIn, newFolderIn } = useFolderCreateActions();

  // Drives the title's save dot.
  const activeIsDirty = useAtomValue(atom_openNoteDirty(filePath)) && !!leaf.activeFilePath;
  const activeFileName = useAtomValue(atom_openNoteFileName(filePath));
  const savedState: SaveState =
    saveStatus.path === leaf.activeFilePath && saveStatus.state === "error"
      ? "error"
      : saveStatus.path === leaf.activeFilePath && saveStatus.state === "saving"
      ? "saving"
      : saveStatus.path === leaf.activeFilePath && saveStatus.state === "saved"
      ? "saved"
      : activeIsDirty
      ? "dirty"
      : "idle";
  // With autosave on, unsaved changes are about to save on their own: the
  // dot stays hidden through autosave's wait (restarted by every edit), and
  // shows only if the note is still unsaved past it. Errors always show.
  const autosave = useAtomValue(atom_autosaveMode) === "afterDelay";
  const [saveLate, setSaveLate] = React.useState(false);
  React.useEffect(() => {
    setSaveLate(false);
    if (!autosave || !activeIsDirty) return;
    const timer = setTimeout(() => setSaveLate(true), AUTOSAVE_DELAY + AUTOSAVE_GRACE);
    return () => clearTimeout(timer);
  }, [autosave, activeIsDirty, content, leaf.activeFilePath]);
  const activeSaveState: SaveState =
    autosave && !saveLate && (savedState === "dirty" || savedState === "saving") ? "idle" : savedState;

  const [tabMenu, setTabMenu] = React.useState<{ x: number; y: number; path: string; fromButton?: boolean } | null>(null);
  const menuButtonRef = React.useRef<HTMLButtonElement>(null);
  // No vault open: the title's "No vault" crumb opens the vault menu.
  const vaultMenuItems = useVaultMenuItems();
  const [vaultMenu, setVaultMenu] = React.useState<{ x: number; y: number } | null>(null);
  const vaultButtonRef = React.useRef<HTMLButtonElement>(null);
  // The note in front, as the title shows it, and its folder.
  // Optimistic: a note being opened (openFile) takes the title at once, its
  // body outlined until the text is read.
  const openingPath = useAtomValue(atom_openingFilePath);
  const pendingPath = openingPath && openingPath !== leaf.activeFilePath ? openingPath : null;
  // On startup the notes' text arrives from browser storage a moment after
  // their names: the same delayed skeleton until then, never an empty note.
  const textPending = !useAtomValue(atom_openNotesHydrated) && leaf.openFilePaths.length > 0;
  const fullWidth = useAtomValue(atom_fullWidth);
  // A rename working on the note in front: its new name shows at once, and
  // the title can't be renamed again until it is done.
  const busy = busyEntry(useAtomValue(atom_busyPaths), filePath);
  const store = useStore();
  const activeTitle = busy?.newName
    ? busy.newName.replace(/\.md$/i, "")
    : pendingPath
    ? (pendingPath.split("/").pop() ?? pendingPath).replace(/\.md$/i, "")
    : ((leaf.activeFilePath ? activeFileName : undefined) || leaf.activeFilePath?.split("/").pop() || t("untitled")).replace(/\.md$/i, "");
  const titlePath = pendingPath ?? leaf.activeFilePath;
  const activeFolder = titlePath && titlePath !== "draft" ? titlePath.split("/").slice(0, -1).join("/") : "";
  // A vault note renames in place from its title; the draft has no file yet.
  const activeHandle = useAtomValue(atom_liveHandles(filePath));
  const canRename = hasVault && filePath !== "draft" && !!activeHandle && !busy;
  // The title menu's Rename: bumped to turn the name into a field in place.
  const [renameRequest, setRenameRequest] = React.useState(0);
  const renameActive = (typed: string) => {
    if (!activeHandle) return;
    const name = /\.md$/i.test(filePath) && !/\.md$/i.test(typed) ? `${typed}.md` : typed;
    void withBusyPaths(store, [[filePath, { op: "rename", newName: name }]], () => renameFile(activeHandle, name, filePath));
  };
  const sidebarOpen = useAtomValue(atom_sidebarOpen);
  const requestSave = useSetAtom(atom_saveRequested);
  // Saves the note in front.
  const saveActive = () => requestSave(true);
  // Whether the note in front is scrolled down: shows the band behind the title.
  const [scrolled, setScrolled] = React.useState(false);
  React.useEffect(() => setScrolled(false), [filePath]);

  const hasFiles = leaf.openFilePaths.length > 0;

  return (
    <div
      data-pane-id={leaf.id}
      className="relative h-full flex flex-col overflow-hidden"
      // Room at the top for the SearchPill: CodeMirror keeps the caret
      // below it, and a board's own toolbar starts under it.
      style={isMobileChrome ? undefined : ({ "--pane-top-room": PANE_TOP_ROOM } as React.CSSProperties)}
      // Scroll doesn't bubble: catch the note's vertical scroller (CodeMirror,
      // a board) on the way down; horizontal ones (wide tables) don't count.
      onScrollCapture={(event) => {
        const el = event.target as HTMLElement;
        // A portaled popover (the folder list) scrolls through here too.
        if (!event.currentTarget.contains(el)) return;
        if (el.scrollHeight <= el.clientHeight) return;
        setScrolled(el.scrollTop > 0);
      }}
    >
      {/* No toolbar (desktop): a quiet header at the pane's top left, the
          file's folder and name. A click on the name renames the file in
          place; a right-click opens its menu. The command palette's SearchPill
          sits in the window's top-right corner, and Show sidebar sits in the
          top-left one while the sidebar is hidden (EditorShell). It floats
          over the page's top margin, so the text starts clear of it. */}
      {!isMobileChrome && scrolled && (
        // Once scrolled, text goes under a solid band the height of the top
        // room, then fades out over a short gradient, so it never runs into
        // the title. At the top there's none, so nothing at the start of the
        // note (the frontmatter panel) is covered.
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col">
          <div style={{ height: PANE_TOP_ROOM }} className="bg-surface" />
          <div className="h-4 bg-gradient-to-b from-surface to-transparent" />
        </div>
      )}
      {!isMobileChrome && (
        <div
          // Clear of the SearchPill in the top-right corner (EditorShell).
          style={{ paddingRight: `calc(${EDITOR_CORNER_WIDTH} + 3rem)` }}
          className={`page-only-hide pointer-events-none absolute inset-x-0 top-2 z-20 flex justify-start transition-[padding,opacity,visibility] duration-layout ease-layout motion-reduce:transition-none ${sidebarOpen ? "pl-3" : "pl-12"}`}
        >
          {/* Faint at rest, full strength under the pointer or the keyboard. */}
          <div className="pointer-events-auto min-w-0 opacity-60 transition-opacity duration-200 hover:opacity-100 focus-within:opacity-100 motion-reduce:transition-none">
            <PaneTitle
              title={hasFiles || pendingPath ? activeTitle : null}
              folder={hasFiles || pendingPath ? activeFolder : ""}
              onOpenFolder={hasVault ? (folder, anchor) => setFolderMenu((open) => (open?.folder === folder ? null : { folder, anchor })) : undefined}
              openFolder={folderMenu?.folder ?? null}
              rootName={hasVault ? vaultName : undefined}
              // A second press closes it, as the name's menu does.
              onVaultMenu={!hasVault && vaultMenuItems.length > 0 ? (anchor) => {
                setVaultMenu((open) => (open ? null : { x: anchor.left, y: anchor.bottom + 4 }));
              } : undefined}
              vaultMenuOpen={!!vaultMenu}
              vaultButtonRef={vaultButtonRef}
              saveState={pendingPath ? "idle" : activeSaveState}
              saveErrorMessage={saveStatus.message}
              onRename={hasFiles && canRename && !pendingPath ? renameActive : undefined}
              renameRequest={renameRequest}
              onSave={hasFiles && !pendingPath ? saveActive : undefined}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!hasFiles) return;
                setTabMenu({ x: e.clientX, y: e.clientY, path: leaf.activeFilePath || "draft" });
              }}
              // The same menu from a click on the name, under it; a second press closes it.
              onMenu={hasFiles && !pendingPath ? (anchor) => {
                if (tabMenu?.fromButton) return setTabMenu(null);
                setTabMenu({ x: anchor.left, y: anchor.bottom + 4, path: leaf.activeFilePath || "draft", fromButton: true });
              } : undefined}
              menuOpen={!!tabMenu?.fromButton}
              menuButtonRef={menuButtonRef}
            />
          </div>
        </div>
      )}

      {/* Pane Content */}
      <div className="flex-1 min-h-0 overscroll-none overflow-auto">
        {pendingPath || textPending ? (
          // Fades in after a moment, so a quick open shows only the title.
          <div role="status" className="flex h-full">
            <span className="sr-only">{t("opening", { title: activeTitle })}</span>
            <NoteSheetSkeleton fullWidth={fullWidth} className="loading-bar-appear" />
          </div>
        ) : leaf.openFilePaths.length === 0 ? (
          <PaneEmptyState onLoadDraft={setContent} />
        ) : (
          // The gate carries the editor's key, so its "already shown" latch
          // follows the editor instance (a draft saved as a file keeps both).
          <PrivateNoteGate key={editorKeyRef.current.key} filePath={filePath} content={content} isActivePane>
            {showBoard ? (
              <BoardViewLoader
                path={filePath}
                content={content}
                onEditAsMarkdown={() => toggleBoardMarkdown(filePath)}
              />
            ) : leaf.activeFilePath && isImagePath(leaf.activeFilePath) ? (
              <ImageViewer path={leaf.activeFilePath} />
            ) : leaf.activeFilePath && isPdfPath(leaf.activeFilePath) ? (
              <PdfViewerLoader key={leaf.activeFilePath} path={leaf.activeFilePath} />
            ) : (
              <MarkdownEditor
                value={content}
                onChange={setContent}
                filePath={leaf.activeFilePath || "draft"}
                onWikiLinkClick={openOrCreateLink}
                onFileLinkClick={(href) => void openFileLink(href, leaf.activeFilePath)}
                placeholder={t("placeholder")}
              />
            )}
          </PrivateNoteGate>
        )}
      </div>

      {folderMenu && (
        <FolderPopover
          folder={folderMenu.folder}
          anchor={folderMenu.anchor}
          currentPath={leaf.activeFilePath ?? null}
          rootName={vaultName}
          onOpenNote={(handle, path) => { void openFile(handle, path); }}
          onNewNote={(folder, name) => void newNoteIn(folder, name)}
          onNewFolder={newFolderIn}
          onShowInFiles={(folder) => showFolderInFiles(folder)}
          // Confirmed, as the palette's Close Vault is.
          onCloseVault={async () => {
            const confirmed = await dialog.confirm(
              t("closeVaultBody"),
              t("closeVaultTitle"),
              t("closeVault"),
              t("cancel"),
            );
            if (confirmed) closeVault();
          }}
          onClose={() => setFolderMenu(null)}
        />
      )}

      {vaultMenu && (
        <TabContextMenu
          x={vaultMenu.x}
          y={vaultMenu.y}
          items={vaultMenuItems}
          label={t("openVault")}
          anchorRef={vaultButtonRef}
          onClose={() => setVaultMenu(null)}
        />
      )}

      {tabMenu && (
        <TabContextMenu
          x={tabMenu.x}
          y={tabMenu.y}
          // The title's menu always belongs to the note in front, so it
          // starts with Save (Ctrl/Cmd+S); the shared note menu follows.
          items={[
            { label: t("save"), icon: <HiOutlineSave size={15} />, shortcut: formatShortcut("S"), disabled: activeSaveState === "saving", onClick: saveActive },
            ...noteMenuItems(tabMenu.path, {
              onRename: canRename && tabMenu.path === filePath ? () => setRenameRequest((n) => n + 1) : undefined,
            }).map((item, i) => (i === 0 ? { ...item, divider: true } : item)),
          ]}
          label={t("fileActions")}
          anchorRef={tabMenu.fromButton ? menuButtonRef : undefined}
          onClose={() => setTabMenu(null)}
        />
      )}
    </div>
  );
}
