"use client";

import React from "react";
import { useTranslations } from "next-intl";
import Button from "@/app/components/Button";
import DialogModal from "@/app/components/DialogModal/DialogModal";
import type { PendingDraft } from "../hooks/use-draft-import";

interface DraftImportDialogProps {
  pendingDraft: PendingDraft | null;
  onConfirm: () => void;
  onCancel: () => void;
}

// Asks before an imported file replaces a draft that already has text.
export default function DraftImportDialog({ pendingDraft, onConfirm, onCancel }: DraftImportDialogProps) {
  const t = useTranslations("editor.draft");
  return (
    <DialogModal isOpened={pendingDraft !== null} onClose={onCancel} styles="!rounded-xl !bg-overlay">
      <div className="flex flex-col gap-6 text-center py-4 px-2">
        <p className="text-lg font-bold tracking-tight">
          {t.rich("overwrite", { name: pendingDraft?.name ?? "", br: () => <br />, b: (chunks) => <span className="text-sage italic">{chunks}</span> })}
        </p>
        <div className="flex gap-3 justify-center">
          <Button variant="primary" className="h-11 px-6 rounded-xl" onClick={onConfirm}>{t("confirm")}</Button>
          <Button variant="secondary" className="h-11 px-6 rounded-xl" onClick={onCancel}>{t("cancel")}</Button>
        </div>
      </div>
    </DialogModal>
  );
}
