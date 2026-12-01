"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useAtomValue, useStore } from "jotai";
import { HiOutlineTrash } from "react-icons/hi";
import Button from "@/app/components/Button";
import { TRASH_RETENTION_DAYS } from "@/app/services/vault-trash";
import { answerTrash, atom_trashRequests } from "./trash-confirm";

const baseName = (path: string) => path.slice(path.lastIndexOf("/") + 1);

// In place of a trash call's chip while it waits: what the companion wants
// to move to the Trash, and the user's answer. Keep is the safe default (it
// takes focus); Move to Trash lets the call go on. Nothing shows once
// answered (the chip then says how it went).
export default function TrashConfirmCard({ toolCallId }: { toolCallId: string }) {
  const t = useTranslations("ai.trash");
  const store = useStore();
  const paths = useAtomValue(atom_trashRequests)[toolCallId];
  if (!paths) return null;

  return (
    <div role="group" aria-label={t("group")} className="flex flex-col gap-2 rounded-lg bg-fill px-3 py-2.5">
      <div className="flex items-start gap-2">
        <HiOutlineTrash size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-fg-muted" />
        <div className="min-w-0">
          <p className="text-ui-footnote font-medium text-fg">
            {paths.length === 1 ? t("moveOne", { name: baseName(paths[0]) }) : t("moveMany", { count: paths.length })}
          </p>
          <p className="truncate text-ui-caption text-fg-muted" title={paths.join("\n")}>
            {t("kept", { paths: paths.length === 1 ? paths[0] : paths.map(baseName).join(", "), days: TRASH_RETENTION_DAYS })}
          </p>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" autoFocus onClick={() => answerTrash(store, toolCallId, false)}>{t("keep")}</Button>
        <Button variant="warning" onClick={() => answerTrash(store, toolCallId, true)}>{t("move")}</Button>
      </div>
    </div>
  );
}
