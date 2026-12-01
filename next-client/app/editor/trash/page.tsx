"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useLocale, useTranslations } from "next-intl";
import { HiOutlineDocumentText, HiOutlineFolder, HiOutlineReply, HiOutlineTrash } from "react-icons/hi";
import Button from "@/app/components/Button";
import { useDialog } from "@/app/hooks/use-dialog";
import { useFileSystem } from "@/app/hooks/use-file-system";
import { deleteTrashSlot, listTrash, restoreFromTrash, type TrashedItem } from "@/app/hooks/file-system/trash-ops";
import { trashDirOf } from "@/app/services/vault-trash";
import { TRASH_RETENTION_DAYS } from "@/app/services/vault-trash";
import type { Translator } from "@/app/i18n/translator";
import ShellPage from "../components/ShellPage";

const deletedLabel = (date: Date | null, t: Translator<"pages">, locale: string) =>
  date
    ? t("trash.deletedOn", { date: date.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" }) })
    : t("trash.deleted");

// The vault's Trash (`.hermesmarkdown/trash`): what Move to Trash put there, newest
// first, each with where it came from. Put Back moves it there again (its
// folders made again if need be); Delete, or Empty Trash, removes it for
// good after asking. Items are emptied on their own after the retention
// period. While one is being put back or deleted its buttons are disabled
// and it shows a spinner.
export default function TrashPage() {
  const t = useTranslations("pages");
  const locale = useLocale();
  const { vaultHandle, scanVault, indexVaultTags } = useFileSystem();
  const dialog = useDialog();
  const [items, setItems] = useState<TrashedItem[] | null>(null);
  // Trash paths being put back or deleted.
  const [busy, setBusy] = useState<ReadonlySet<string>>(new Set());
  const markBusy = (targets: TrashedItem[], on: boolean) => setBusy((prev) => {
    const next = new Set(prev);
    for (const item of targets) {
      if (on) next.add(item.trashPath);
      else next.delete(item.trashPath);
    }
    return next;
  });

  const reload = useCallback(async () => {
    setItems(vaultHandle ? await listTrash(vaultHandle) : []);
  }, [vaultHandle]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const putBack = async (item: TrashedItem) => {
    if (!vaultHandle || busy.has(item.trashPath)) return;
    markBusy([item], true);
    try {
      const path = await restoreFromTrash(vaultHandle, item);
      await scanVault(vaultHandle);
      void indexVaultTags();
      toast.success(path.includes("/")
        ? t("trash.putBackDone", { name: item.name, folder: path.split("/").slice(0, -1).join("/") })
        : t("trash.putBackDoneVault", { name: item.name }));
    } catch (err: any) {
      toast.error(err?.message || t("trash.putBackFailed", { name: item.name }));
    }
    await reload();
    markBusy([item], false);
  };

  const remove = async (targets: TrashedItem[], message: string) => {
    if (!vaultHandle || targets.length === 0) return;
    if (!(await dialog.confirm(message, t("trash.confirmTitle"), t("trash.delete")))) return;
    markBusy(targets, true);
    // Slot names can repeat across library folders' Trashes.
    const slots = new Map(targets.map((item) => [`${trashDirOf(item.trashPath)}/${item.slot}`, item]));
    for (const { slot, trashPath } of slots.values()) {
      try {
        await deleteTrashSlot(vaultHandle, slot, trashDirOf(trashPath));
      } catch (err) {
        console.error("Failed to delete from the Trash:", err);
        toast.error(t("trash.deleteFailed"));
      }
    }
    await reload();
    markBusy(targets, false);
  };

  return (
    <ShellPage title={t("trash.title")} help={{ href: "/documentation/organizing-files", label: t("trash.help") }}>
      <main className="min-h-0 flex-1 overflow-y-auto custom-scrollbar">
        <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-8">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-0 flex-1">
              <h1 className="text-ui-title-2 font-semibold tracking-tight">{t("trash.title")}</h1>
              <p className="mt-1 text-ui-footnote text-fg-muted">
                {t("trash.intro", { days: TRASH_RETENTION_DAYS })}
              </p>
            </div>
            {!!items?.length && (
              <Button
                variant="small"
                isDisabled={busy.size > 0}
                onClick={() => void remove(items, items.length === 1 ? t("trash.confirmEmptyOne") : t("trash.confirmEmpty", { count: items.length }))}
              >
                <HiOutlineTrash size={14} aria-hidden /> {t("trash.emptyTrash")}
              </Button>
            )}
          </div>

          {!vaultHandle ? (
            <p className="rounded-xl border border-edge-subtle bg-surface px-4 py-3 text-ui-footnote text-fg-muted">
              {t("trash.noVault")}
            </p>
          ) : items === null ? null : items.length === 0 ? (
            <p className="text-ui-footnote text-fg-muted">{t("trash.empty")}</p>
          ) : (
            <ul aria-label={t("trash.items")} className="divide-y divide-edge-subtle overflow-hidden rounded-xl border border-edge-subtle bg-surface">
              {items.map((item) => {
                const from = item.originalPath?.split("/").slice(0, -1).join("/");
                const isBusy = busy.has(item.trashPath);
                return (
                  <li key={item.trashPath} aria-busy={isBusy || undefined} className="flex items-center gap-3 px-4 py-2.5">
                    {item.kind === "directory"
                      ? <HiOutlineFolder size={16} aria-hidden className="shrink-0 text-fg-faint" />
                      : <HiOutlineDocumentText size={16} aria-hidden className="shrink-0 text-fg-faint" />}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-ui-subhead">{item.name.replace(/\.md$/, "")}</p>
                      <p className="truncate text-ui-caption text-fg-faint">
                        {from
                          ? t("trash.from", { deleted: deletedLabel(item.deletedAt, t, locale), folder: from })
                          : deletedLabel(item.deletedAt, t, locale)}
                      </p>
                    </div>
                    {isBusy && (
                      // After a moment (a quick one shows nothing).
                      <span role="status" aria-label={t("trash.working")} className="loading-bar-appear flex h-3 w-3 shrink-0 items-center justify-center">
                        <span className="h-3 w-3 animate-spin rounded-full border-[1.5px] border-fg-faint border-t-transparent motion-reduce:animate-none" />
                      </span>
                    )}
                    <Button variant="small" isDisabled={isBusy} onClick={() => void putBack(item)} aria-label={t("trash.putBackItem", { name: item.name })}>
                      <HiOutlineReply size={14} aria-hidden /> {t("trash.putBack")}
                    </Button>
                    <Button
                      variant="small"
                      isDisabled={isBusy}
                      onClick={() => void remove([item], t("trash.confirmDelete", { name: item.name }))}
                      aria-label={t("trash.deleteItem", { name: item.name })}
                    >
                      {t("trash.delete")}
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>
    </ShellPage>
  );
}
