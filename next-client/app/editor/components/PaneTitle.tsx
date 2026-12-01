"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { HiOutlineRefresh, HiOutlineSave } from "react-icons/hi";
import Button from "@/app/components/Button";
import BareInput from "@/app/components/Input/BareInput";
import { formatShortcut } from "@/app/utils/platform";
import type { SaveState } from "./save-state";

interface PaneTitleProps {
  /** The note's name as shown, without `.md`; null when nothing is open. */
  title: string | null;
  /** The note's folder in the vault (`Work/Projects`); empty at the root. */
  folder?: string;
  /** Opens a breadcrumb's folder (FolderPopover) below `anchor`, or closes
   *  it when it is `openFolder`; absent leaves the breadcrumb plain text. */
  onOpenFolder?: (folder: string, anchor: DOMRect) => void;
  /** The folder whose popover is open: its crumb keeps the pressed look. */
  openFolder?: string | null;
  /** The vault's name: with `onOpenFolder`, the first crumb, opening the
   *  vault's root (shown alone when no note is open). */
  rootName?: string;
  /** No vault open: a "No vault" crumb leads instead, opening (or closing)
   *  the vault menu below `anchor`; absent shows no crumb. */
  onVaultMenu?: (anchor: DOMRect) => void;
  /** The vault menu is open from its crumb: keeps its pressed look. */
  vaultMenuOpen?: boolean;
  /** The "No vault" crumb, so the menu can treat presses on it as a toggle. */
  vaultButtonRef?: React.Ref<HTMLButtonElement>;
  saveState: SaveState;
  saveErrorMessage?: string;
  /** Renames the note in place; absent when it can't be (the draft, no vault). */
  onRename?: (name: string) => void;
  /** Bumped to start renaming in place (the menu's Rename). */
  renameRequest?: number;
  /** Saves the note; absent makes the save state plain text. */
  onSave?: () => void;
  /** The note's menu (Copy Contents, Pin, Close). */
  onContextMenu: (event: React.MouseEvent) => void;
  /** Opens (or closes) the same menu from a click on the name, below
   *  `anchor`; absent leaves the name plain text (no note open). */
  onMenu?: (anchor: DOMRect) => void;
  /** The menu is open from the name: keeps its pressed look. */
  menuOpen?: boolean;
  /** The name's button, so the menu can treat presses on it as a toggle. */
  menuButtonRef?: React.Ref<HTMLButtonElement>;
}

const TITLE_CLASS = "h-8 rounded-lg px-2 text-ui-footnote";
// The name and every folder crumb share one box, hover and pressed look, so
// a click on either reads the same. (Written out whole: Tailwind only sees
// literal class names.)
const PRESSABLE_CLASS = `${TITLE_CLASS} flex items-center truncate transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--fg)_6%,var(--surface))] hover:text-fg focus-visible:text-fg`;
const PRESSED_CLASS = "bg-[color-mix(in_srgb,var(--fg)_6%,var(--surface))] text-fg";

// A deep path keeps its first and last folders and folds the middle into
// "…": `Work / … / Clients`. The full path is the breadcrumb's tooltip.
export function collapseCrumbs(crumbs: string[]): string[] {
  return crumbs.length > 2 ? [crumbs[0], "…", crumbs[crumbs.length - 1]] : crumbs;
}

// The folder each shown crumb opens: its own path; the folded "…" opens the
// last folder it hides, and the popover's ← steps up through the rest. With
// `rootName` the vault's root ("") leads and takes the first folder's place:
// `Vault / Work / Projects`, deeper `Vault / … / Clients`.
export function crumbTargets(crumbs: string[], rootName?: string): { label: string; path: string; title?: string }[] {
  const pathAt = (i: number) => crumbs.slice(0, i + 1).join("/");
  const root = rootName === undefined ? null : { label: rootName, path: "" };
  if (crumbs.length <= 2) {
    const folders = crumbs.map((label, i) => ({ label, path: pathAt(i) }));
    return root ? [root, ...folders] : folders;
  }
  const last = crumbs.length - 1;
  const folded = root ? 0 : 1;
  return [
    root ?? { label: crumbs[0], path: pathAt(0) },
    { label: "…", path: pathAt(last - 1), title: crumbs.slice(folded, last).join(" / ") },
    { label: crumbs[last], path: pathAt(last) },
  ];
}

const CRUMB_CLASS = `${PRESSABLE_CLASS} shrink-0 max-w-[10rem]`;
// Between crumbs and before the name alike.
const SEPARATOR_CLASS = "shrink-0 px-0.5 opacity-60";

// The pane's header, at its top left: the note's folder as a faint
// breadcrumb (the middle of a deep one folded; with `onOpenFolder` each
// folder is a button that opens its contents, led by the vault's root, which
// stands alone when no note is open; with no vault a "No vault" crumb leads,
// opening the vault menu), then its name, then a dot
// while the note is unsaved, saving or failed to save (SaveDot: hover shows
// the save glyph, a click saves; PaneLeaf keeps it quiet through autosave's
// wait). The name is the file name; a click on it (or a right-click on the
// header) opens the note's menu below it, a second click closes it. The
// menu's Rename (`renameRequest`) turns the name into a field in place:
// Enter or clicking away renames the file, Escape backs out (no prompt, no
// palette). The palette's SearchPill sits in the window's top-right corner
// (EditorShell). Quiet, and always shown: it stays while you type.
export default function PaneTitle({ title, folder = "", onOpenFolder, openFolder = null, rootName, onVaultMenu, vaultMenuOpen = false, vaultButtonRef, saveState, saveErrorMessage, onRename, renameRequest = 0, onSave, onContextMenu, onMenu, menuOpen = false, menuButtonRef }: PaneTitleProps) {
  const t = useTranslations("editor.title");
  const [editing, setEditing] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const finished = React.useRef(false);
  const showDot = title !== null && (saveState === "dirty" || saveState === "saving" || saveState === "error");
  const label = title ?? t("noFile");
  const crumbs = folder.split("/").filter(Boolean);
  const shownCrumbs = collapseCrumbs(crumbs);
  const targets = onOpenFolder ? crumbTargets(crumbs, rootName) : [];
  const showCrumbs = onOpenFolder ? targets.length > 0 : crumbs.length > 0;
  // No file open in a vault: the root crumb alone, no name after it.
  const rootOnly = title === null && (targets.length > 0 || !!onVaultMenu);

  React.useEffect(() => {
    if (!editing) return;
    finished.current = false;
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [editing]);

  // A rename elsewhere (or another note in front) ends the edit.
  React.useEffect(() => setEditing(false), [title]);

  // The menu's Rename starts one.
  React.useEffect(() => {
    if (renameRequest && onRename) setEditing(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [renameRequest]);

  const finish = (commit: boolean) => {
    if (finished.current) return;
    finished.current = true;
    setEditing(false);
    const typed = inputRef.current?.value.trim() ?? "";
    if (commit && typed && typed !== title) onRename?.(typed);
  };

  return (
    <div
      onContextMenu={onContextMenu}
      className="flex min-w-0 items-center gap-0.5 text-ui-footnote text-fg-faint"
    >
      {onVaultMenu && !onOpenFolder && (
        <span className={`${rootOnly ? "flex" : "hidden sm:flex"} min-w-0 shrink-[2] items-center`}>
          <Button
            ref={vaultButtonRef}
            variant="unstyled"
            onClick={(e) => { e.stopPropagation(); onVaultMenu(e.currentTarget.getBoundingClientRect()); }}
            title={t("openVault")}
            aria-label={t("noVaultLabel")}
            aria-haspopup="menu"
            aria-expanded={vaultMenuOpen}
            className={`${CRUMB_CLASS} ${vaultMenuOpen ? PRESSED_CLASS : ""}`}
          >
            {t("noVault")}
          </Button>
          {!rootOnly && <span aria-hidden="true" className={SEPARATOR_CLASS}>{"/"}</span>}
        </span>
      )}
      {showCrumbs && (
        // Shrinks before the name does; the slash before the name never goes.
        // Alone (no note open) it has the room, so it shows at every width.
        <span className={`${rootOnly ? "flex" : "hidden sm:flex"} min-w-0 shrink-[2] items-center`} title={onOpenFolder ? undefined : crumbs.join(" / ")}>
          {onOpenFolder ? (
            <nav aria-label={t("folder")} className="flex min-w-0 items-center overflow-hidden">
              {targets.map((crumb, i) => (
                <React.Fragment key={crumb.path}>
                  {i > 0 && <span aria-hidden="true" className={SEPARATOR_CLASS}>{"/"}</span>}
                  <Button
                    variant="unstyled"
                    // As the name's menu: a second click closes the popover, so
                    // the press mustn't reach its click-outside handler first.
                    onMouseDown={(e) => { if (openFolder === crumb.path) e.stopPropagation(); }}
                    onClick={(e) => { e.stopPropagation(); onOpenFolder(crumb.path, e.currentTarget.getBoundingClientRect()); }}
                    title={crumb.title ?? (crumb.path ? crumb.path.split("/").join(" / ") : crumb.label)}
                    aria-label={crumb.title ? t("folders", { path: crumb.title }) : t("folderNamed", { name: crumb.label })}
                    aria-haspopup="dialog"
                    aria-expanded={openFolder === crumb.path}
                    className={`${CRUMB_CLASS} ${openFolder === crumb.path ? PRESSED_CLASS : ""}`}
                  >
                    {crumb.label}
                  </Button>
                </React.Fragment>
              ))}
            </nav>
          ) : (
            <span className={`${TITLE_CLASS} flex items-center truncate`}>{shownCrumbs.join(" / ")}</span>
          )}
          {!rootOnly && <span aria-hidden="true" className={SEPARATOR_CLASS}>{"/"}</span>}
        </span>
      )}
      {rootOnly ? null : editing ? (
        <BareInput
          ref={inputRef}
          aria-label={t("fileName")}
          defaultValue={label}
          spellCheck={false}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              finish(true);
            } else if (e.key === "Escape") {
              e.preventDefault();
              finish(false);
            }
          }}
          onBlur={() => finish(true)}
          onClick={(e) => e.stopPropagation()}
          style={{ width: `${Math.max(label.length + 2, 8)}ch` }}
          className={`${TITLE_CLASS} min-w-0 max-w-full bg-[color-mix(in_srgb,var(--fg)_6%,var(--surface))] text-fg outline-none ring-1 ring-accent/40`}
        />
      ) : onMenu ? (
        <Button
          ref={menuButtonRef}
          variant="unstyled"
          onClick={(e) => { e.stopPropagation(); onMenu(e.currentTarget.getBoundingClientRect()); }}
          title={t("fileActions")}
          aria-label={t("fileActionsOf", { name: label })}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          className={`${PRESSABLE_CLASS} min-w-0 text-fg-muted ${menuOpen ? PRESSED_CLASS : ""}`}
        >
          <span className="truncate">{label}</span>
        </Button>
      ) : (
        <span className={`${TITLE_CLASS} flex min-w-0 items-center truncate text-fg-muted`}>
          <span className="truncate">{label}</span>
        </span>
      )}
      {showDot && !editing && <SaveDot state={saveState} errorMessage={saveErrorMessage} onSave={onSave} />}
    </div>
  );
}

// The dot after the name, as a document window's close button shows unsaved
// changes: grey while edited, pulsing while saving, warm red when the save
// failed. Hover or focus turns it into the save glyph (retry after a
// failure), and a click saves, as Ctrl/Cmd+S does. Not a button while saving.
function SaveDot({ state, errorMessage, onSave }: { state: SaveState; errorMessage?: string; onSave?: () => void }) {
  const t = useTranslations("editor.save");
  const error = state === "error";
  const label = error ? errorMessage || t("couldNotSave") : state === "saving" ? t("saving") : t("dirty");
  const dot = (
    <span
      className={`h-1.5 w-1.5 rounded-full ${error ? "bg-danger" : state === "saving" ? "bg-fg-faint motion-safe:animate-pulse" : "bg-fg-muted"} ${onSave ? "group-hover:hidden group-focus-visible:hidden" : ""}`}
    />
  );
  if (state === "saving" || !onSave) {
    return <span role="status" aria-label={label} title={label} className="flex h-7 w-7 shrink-0 items-center justify-center">{dot}</span>;
  }
  const Glyph = error ? HiOutlineRefresh : HiOutlineSave;
  return (
    <Button
      variant="icon-small"
      onClick={(e) => { e.stopPropagation(); onSave(); }}
      title={t("title", { action: error ? t("clickToRetry", { label }) : t("save"), shortcut: formatShortcut("S") })}
      aria-label={t("labelAction", { label, action: error ? t("retry") : t("save") })}
      className={`group ${error ? "text-danger hover:text-danger" : "focus-visible:text-fg"}`}
    >
      {dot}
      <Glyph size={14} aria-hidden="true" className="hidden group-hover:block group-focus-visible:block" />
    </Button>
  );
}
