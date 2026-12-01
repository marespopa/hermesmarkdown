"use client";

import {
  HiOutlineDocumentText,
  HiOutlineDuplicate,
  HiOutlineFolderAdd,
  HiOutlineMinusCircle,
  HiOutlinePencil,
  HiOutlineTemplate,
  HiOutlineTrash,
} from "react-icons/hi";
import { TEMPLATES_FOLDER } from "@/app/utils/templates/template-registry";
import { TbPinned } from "react-icons/tb";
import { isMountRoot } from "@/app/services/library-roots";
import type { Translator } from "@/app/i18n/translator";
import { fileCreateActions } from "./file-create-actions";
import { renameShortcut, trashShortcut, type TreeMenuItem } from "./TreeContextMenu";
import type { VaultFileTreeProps } from "./tree-model";
import type { MenuTarget, useTreeActions } from "./use-tree-actions";

const ICON = { size: 14, className: "opacity-80 shrink-0" };

// The menu for a right-clicked (or ⋯) row, several selected rows, or the
// empty space below the rows, in the app's language (`t`, the `shell` messages).
export function treeMenuItems(
  target: MenuTarget,
  props: VaultFileTreeProps,
  actions: ReturnType<typeof useTreeActions>,
  t: Translator<"shell">,
): TreeMenuItem[] {
  const newItems = (parentPath: string): TreeMenuItem[] => {
    const items: TreeMenuItem[] = fileCreateActions({
      newNote: props.createNewFile ? () => actions.startCreate("file", parentPath) : undefined,
      newFolder: props.createFolder ? () => actions.startCreate("folder", parentPath) : undefined,
    }, t).map(({ label, icon, onSelect }) => ({ label, icon, onSelect }));
    // Never into the templates folder itself.
    const inTemplates = parentPath === TEMPLATES_FOLDER || parentPath.startsWith(`${TEMPLATES_FOLDER}/`);
    if (props.newFromFolderTemplate && !inTemplates) {
      items.push({
        label: t("tree.newFromTemplate"),
        icon: <HiOutlineTemplate {...ICON} />,
        onSelect: () => void props.newFromFolderTemplate!(parentPath).then((path) => {
          if (path) actions.reveal([path]);
        }),
      });
    }
    return items;
  };

  if (target.type === "background") {
    // Another disk folder, listed and searched with the vault.
    const add: TreeMenuItem[] = props.addLibraryFolder
      ? [{
          label: t("tree.addLibraryFolder"),
          icon: <HiOutlineFolderAdd {...ICON} />,
          separated: true,
          onSelect: () => void props.addLibraryFolder!(),
        }]
      : [];
    const create = newItems("");
    return [...create, ...add.map((item) => ({ ...item, separated: create.length > 0 }))];
  }

  // Library folders never go to the Trash (trashItems refuses them too).
  const paths = actions.targetPaths(target.path).filter((path) => !isMountRoot(path));
  if (paths.length === 0) paths.push(target.path);
  const trash: TreeMenuItem = {
    label: paths.length > 1 ? t("tree.moveItemsToTrash", { count: paths.length }) : t("tree.moveToTrash"),
    icon: <HiOutlineTrash {...ICON} />,
    shortcut: trashShortcut(t("tree.trashShortcutDel")),
    destructive: true,
    separated: true,
    onSelect: () => void actions.trashPaths(paths),
  };
  if (paths.length > 1) {
    const notes = paths.filter((path) => actions.kindOf(path) === "file");
    return [
      ...(notes.length > 0
        ? [{
            label: notes.length > 1 ? t("tree.openFiles", { count: notes.length }) : t("tree.open"),
            icon: <HiOutlineDocumentText {...ICON} />,
            onSelect: () => notes.forEach(actions.openPath),
          }]
        : []),
      { ...trash, separated: notes.length > 0 },
    ];
  }

  const rename: TreeMenuItem = {
    label: t("tree.rename"),
    icon: <HiOutlinePencil {...ICON} />,
    shortcut: renameShortcut(),
    // The flat search list has no field to rename in: the name prompt.
    onSelect: () => {
      if (props.treeView) {
        actions.startRename(target.path);
        return;
      }
      const file = actions.entryByPath.get(target.path);
      if (file) props.renameFile(file.handle, undefined, target.path);
    },
  };
  // Pin / Unpin: adds the note or folder to the sidebar's Pinned section.
  const targetPath = target.path;
  const pinItems = (kind: "file" | "folder", separated: boolean): TreeMenuItem[] =>
    props.isPinned && props.togglePin
      ? [{
          label: props.isPinned(targetPath, kind) ? t("tree.unpin") : t("tree.pin"),
          icon: <TbPinned {...ICON} />,
          separated,
          onSelect: () => props.togglePin!(targetPath, kind),
        }]
      : [];

  if (target.kind === "folder" && isMountRoot(target.path)) {
    // A library's added folder: removed from the library, never renamed or
    // trashed (its files stay on disk).
    const create = newItems(target.path);
    const pin = pinItems("folder", create.length > 0);
    const remove: TreeMenuItem[] = props.removeLibraryFolder
      ? [{
          label: t("tree.removeFromLibrary"),
          icon: <HiOutlineMinusCircle {...ICON} />,
          separated: create.length + pin.length > 0,
          onSelect: () => void props.removeLibraryFolder!(targetPath),
        }]
      : [];
    return [...create, ...pin, ...remove];
  }

  if (target.kind === "folder") {
    const create = newItems(target.path);
    const pin = pinItems("folder", create.length > 0);
    return [...create, ...pin, { ...rename, separated: create.length + pin.length > 0 }, trash];
  }

  const entry = actions.entryByPath.get(target.path);
  return [
    { label: t("tree.open"), icon: <HiOutlineDocumentText {...ICON} />, onSelect: () => actions.openPath(target.path) },
    ...pinItems("file", false),
    { ...rename, separated: true },
    ...(props.duplicateFile && entry
      ? [{ label: t("tree.duplicate"), icon: <HiOutlineDuplicate {...ICON} />, onSelect: () => props.duplicateFile!(entry.handle) }]
      : []),
    trash,
  ];
}
