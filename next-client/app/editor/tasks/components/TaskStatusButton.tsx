"use client";

import React from "react";
import { appT } from "@/app/i18n/app-translator";
import { useTranslations } from "next-intl";
import Button from "@/app/components/Button";
import TabContextMenu, { type TabContextMenuItem } from "@/app/editor/components/TabContextMenu";
import { type TaskStatus } from "@/app/utils/task-status";

// The ring drawn for each status: empty (to do), half-filled (in progress),
// pause bars (on hold), filled with a check (done), dashed (cancelled).
export function TaskStatusIcon({ status, size = 16 }: { status: TaskStatus; size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" className="shrink-0">
      {status === "todo" && <circle cx="8" cy="8" r="6.25" fill="none" stroke="var(--fg-faint)" strokeWidth="1.5" />}
      {status === "prog" && (
        <>
          <circle cx="8" cy="8" r="6.25" fill="none" stroke="var(--task-prog)" strokeWidth="1.5" />
          <path d="M8 3.75 A4.25 4.25 0 0 1 8 12.25 Z" fill="var(--task-prog)" />
        </>
      )}
      {status === "hold" && (
        <>
          <circle cx="8" cy="8" r="6.25" fill="none" stroke="var(--task-hold)" strokeWidth="1.5" />
          <path d="M6.5 5.75v4.5M9.5 5.75v4.5" stroke="var(--task-hold)" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
      {status === "done" && (
        <>
          <circle cx="8" cy="8" r="7" fill="var(--task-done)" />
          <path d="M5 8.25l2 2 4-4.25" fill="none" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {status === "cancelled" && (
        <>
          <circle cx="8" cy="8" r="6.25" fill="none" stroke="var(--fg-faint)" strokeWidth="1.5" strokeDasharray="2.2 2" />
          <path d="M5.5 8h5" stroke="var(--fg-faint)" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

// What a click does from each status (cycledStatus) is `pages.tasks.clickVerb.<status>`.

const MENU_ORDER: TaskStatus[] = ["todo", "prog", "hold", "done", "cancelled"];

export function taskStatusMenuItems(current: TaskStatus, onSetStatus: (status: TaskStatus) => void): TabContextMenuItem[] {
  return MENU_ORDER.map((status) => ({
    label: appT("editor")(`taskStatus.${status}`),
    icon: <TaskStatusIcon status={status} size={14} />,
    checked: status === current,
    divider: status === "cancelled",
    onClick: () => onSetStatus(status),
  }));
}

// A task's status control. A click moves the task on a status, as Mod-Enter
// does in the editor (to do → in progress → done → to do; on hold resumes,
// cancelled reopens); right-click (a long press on touch) opens the menu of every
// status, after any `extraItems` (the row's Open Note). `menuAt` lets the
// row open the same menu from its own button (`menuAnchorRef`, so pressing
// that button again closes it).
export default function TaskStatusButton({
  status,
  onToggle,
  onSetStatus,
  menuAt,
  menuAnchorRef,
  onMenuClose,
  extraItems,
}: {
  status: TaskStatus;
  onToggle: () => void;
  onSetStatus: (status: TaskStatus) => void;
  menuAt?: { x: number; y: number } | null;
  menuAnchorRef?: React.RefObject<HTMLElement | null>;
  onMenuClose?: () => void;
  extraItems?: TabContextMenuItem[];
}) {
  const t = useTranslations("pages.tasks");
  const tEditor = useTranslations("editor");
  const [ownMenu, setOwnMenu] = React.useState<{ x: number; y: number } | null>(null);
  const menu = menuAt ?? ownMenu;
  const closeMenu = React.useCallback(() => {
    setOwnMenu(null);
    onMenuClose?.();
  }, [onMenuClose]);

  return (
    <>
      <Button
        variant="unstyled"
        role="checkbox"
        aria-checked={status === "done" ? true : status === "prog" ? "mixed" : false}
        aria-label={t("statusButton", { status: tEditor(`taskStatus.${status}`), action: t(`clickVerb.${status}`) })}
        title={tEditor(`taskStatus.${status}`)}
        onClick={onToggle}
        onContextMenu={(e) => {
          e.preventDefault();
          setOwnMenu({ x: e.clientX, y: e.clientY });
        }}
        className="relative -m-1.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full [@media(pointer:coarse)]:h-9 [@media(pointer:coarse)]:w-9"
      >
        <TaskStatusIcon status={status} />
      </Button>
      {menu && (
        <TabContextMenu
          x={menu.x}
          y={menu.y}
          label={t("statusMenu")}
          anchorRef={menuAt ? menuAnchorRef : undefined}
          items={[
            ...(extraItems ?? []),
            ...taskStatusMenuItems(status, onSetStatus).map((item, i) => (i === 0 && extraItems?.length ? { ...item, divider: true } : item)),
          ]}
          onClose={closeMenu}
        />
      )}
    </>
  );
}
