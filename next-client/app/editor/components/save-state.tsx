"use client";

import React from "react";
import { HiOutlineCheckCircle, HiOutlineExclamationCircle, HiOutlineSave } from "react-icons/hi";

// A note's save state, as the pane title, the mobile file bar and the Save
// command show it.
export type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

// Icon + label version — used where there's room to spell out the state
// explicitly (mobile header, pane Save button) rather than relying on a
// color-coded dot, which tested as unclear on its own. Each state differs in
// shape, not only color: unsaved adds a badge to the save glyph, saved is a
// check, error an exclamation mark. Each state's name is a message
// (`editor.save.<state>`).
export const statusMeta: Record<
  SaveState,
  {
    Icon: React.ComponentType<{ size?: number; className?: string }> | null;
    badge?: boolean;
    className: string;
  }
> = {
  idle: { Icon: HiOutlineSave, className: "text-fg-faint" },
  dirty: { Icon: HiOutlineSave, badge: true, className: "text-task-hold" },
  saving: { Icon: null, className: "text-fg-muted" },
  saved: { Icon: HiOutlineCheckCircle, className: "text-task-done" },
  error: { Icon: HiOutlineExclamationCircle, className: "text-danger" },
};

// The glyph for a save state: a spinner while saving, otherwise the state's
// icon, with a dot badge while there are unsaved changes.
export function SaveStateIcon({ state, size, className }: { state: SaveState; size: number; className?: string }) {
  const meta = statusMeta[state];
  if (!meta.Icon) {
    return <span className="block w-3.5 h-3.5 rounded-full border-2 border-edge border-t-fg-muted animate-spin" />;
  }
  return (
    <span className={`relative inline-flex ${className ?? ""}`}>
      <meta.Icon size={size} />
      {meta.badge && (
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-task-hold ring-2 ring-chrome"
        />
      )}
    </span>
  );
}
