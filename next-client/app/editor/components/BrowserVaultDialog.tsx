"use client";

import { useCallback, useEffect, useState } from "react";
import { useAtom } from "jotai";
import { useLocale, useTranslations } from "next-intl";
import { HiOutlinePencil, HiOutlineTrash } from "react-icons/hi";
import Button from "@/app/components/Button";
import DialogModal from "@/app/components/DialogModal/DialogModal";
import Input from "@/app/components/Input";
import { atom_browserVaultDialogOpen } from "@/app/atoms/ui-atoms";
import { useFileSystem } from "@/app/hooks/use-file-system";
import {
  formatBytes,
  getStorageStatus,
  requestPersistentStorage,
  type BrowserVaultDescriptor,
  type StorageStatus,
} from "@/app/services/opfs";

function formatDate(timestamp: number | undefined, locale: string): string | null {
  if (!timestamp) return null;
  return new Date(timestamp).toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" });
}

// Create, reopen, rename or delete vaults kept in the browser's private storage, and
// see how much storage they use.
export default function BrowserVaultDialog() {
  const t = useTranslations("shell");
  const locale = useLocale();
  const [isOpen, setIsOpen] = useAtom(atom_browserVaultDialogOpen);
  const { listBrowserVaults, createBrowserVault, openBrowserVault, renameBrowserVault, deleteBrowserVault } = useFileSystem();
  const [vaults, setVaults] = useState<BrowserVaultDescriptor[]>([]);
  const [vaultName, setVaultName] = useState("");
  const [storage, setStorage] = useState<StorageStatus | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [nextVaults, nextStorage] = await Promise.all([listBrowserVaults(), getStorageStatus()]);
      setVaults(nextVaults);
      setStorage(nextStorage);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : t("browserVaults.unavailable"));
    }
  }, [listBrowserVaults, t]);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setConfirmDeleteId(null);
    setRenaming(null);
    void refresh();
  }, [isOpen, refresh]);

  const close = () => {
    if (isBusy) return;
    setIsOpen(false);
  };

  const run = async (action: () => Promise<boolean>, closeOnSuccess: boolean) => {
    setIsBusy(true);
    setError(null);
    try {
      const ok = await action();
      if (ok && closeOnSuccess) {
        setIsOpen(false);
      } else {
        await refresh();
      }
    } finally {
      setIsBusy(false);
    }
  };

  const create = () => {
    if (!vaultName.trim()) {
      setError(t("browserVaults.needName"));
      return;
    }
    void run(async () => {
      const ok = await createBrowserVault(vaultName);
      if (ok) setVaultName("");
      return ok;
    }, true);
  };

  const rename = (vault: BrowserVaultDescriptor) => {
    if (!renaming) return;
    const name = renaming.name;
    void run(async () => {
      const ok = await renameBrowserVault(vault, name);
      if (ok) setRenaming(null);
      return ok;
    }, false);
  };

  const keepData = async () => {
    const persisted = await requestPersistentStorage();
    if (!persisted) setError(t("browserVaults.declined"));
    await refresh();
  };

  return (
    <DialogModal isOpened={isOpen} onClose={close} styles="!max-w-lg" ariaLabelledBy="browser-vault-title" mobileSheet>
      <div className="space-y-5">
        <div>
          <h2 id="browser-vault-title" className="text-ui-title-3 font-bold">{t("browserVaults.title")}</h2>
          <p className="mt-1 text-ui-footnote text-fg-muted">{t("browserVaults.intro")}</p>
        </div>

        <div className="flex gap-2 items-end">
          <Input
            name="browser-vault-name"
            label={t("browserVaults.newName")}
            value={vaultName}
            handleChange={(event) => setVaultName(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Enter") create(); }}
            placeholder={t("browserVaults.namePlaceholder")}
            disabled={isBusy}
          />
          <Button
            variant="primary"
            className="shrink-0 mb-2"
            onClick={create}
            disabled={!vaultName.trim() || isBusy}
          >
            {t("common.create")}
          </Button>
        </div>

        {error && <p role="alert" className="text-ui-footnote text-red-600">{error}</p>}

        <div className="max-h-64 overflow-y-auto rounded-xl border border-edge">
          {vaults.length === 0 ? (
            <p className="p-4 text-ui-footnote text-fg-muted">{t("browserVaults.none")}</p>
          ) : (
            vaults.map((vault) => {
              const created = formatDate(vault.createdAt, locale);
              const exported = formatDate(vault.lastExportedAt, locale);
              return (
                <div key={vault.id} className="flex items-center gap-1 pr-2 border-b border-edge last:border-b-0">
                  {renaming?.id === vault.id ? (
                    <div className="flex flex-1 items-end gap-2 px-4 py-2">
                      <Input
                        name="browser-vault-rename"
                        label={t("browserVaults.vaultName")}
                        value={renaming.name}
                        handleChange={(event) => setRenaming({ id: vault.id, name: event.target.value })}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") rename(vault);
                          if (event.key === "Escape") { event.stopPropagation(); setRenaming(null); }
                        }}
                        disabled={isBusy}
                        autoFocus
                      />
                      <span className="mb-2 flex shrink-0 gap-2">
                        <Button variant="tertiary" onClick={() => setRenaming(null)} disabled={isBusy}>{t("common.cancel")}</Button>
                        <Button variant="primary" onClick={() => rename(vault)} disabled={!renaming.name.trim() || isBusy}>
                          {t("common.save")}
                        </Button>
                      </span>
                    </div>
                  ) : confirmDeleteId === vault.id ? (
                    <div className="flex flex-1 items-center justify-between gap-2 px-4 py-2">
                      <span className="text-ui-footnote">{t("browserVaults.confirmDelete", { name: vault.displayName })}</span>
                      <span className="flex shrink-0 gap-2">
                        <Button variant="tertiary" onClick={() => setConfirmDeleteId(null)} disabled={isBusy}>{t("common.cancel")}</Button>
                        <Button variant="warning" onClick={() => void run(() => deleteBrowserVault(vault), false)} disabled={isBusy}>
                          {t("common.delete")}
                        </Button>
                      </span>
                    </div>
                  ) : (
                    <>
                      <Button
                        variant="menu-item"
                        className="rounded-none text-left flex-1"
                        onClick={() => void run(() => openBrowserVault(vault), true)}
                        disabled={isBusy}
                      >
                        <span className="min-w-0">
                          <span className="block truncate">{vault.displayName}</span>
                          <span className="block text-ui-caption text-fg-faint">
                            {created ? t("browserVaults.created", { date: created }) : t("browserVaults.recovered")}
                            {` · ${exported ? t("browserVaults.backedUp", { date: exported }) : t("browserVaults.neverBackedUp")}`}
                          </span>
                        </span>
                      </Button>
                      <Button
                        variant="icon"
                        aria-label={t("browserVaults.rename", { name: vault.displayName })}
                        onClick={() => { setConfirmDeleteId(null); setRenaming({ id: vault.id, name: vault.displayName }); }}
                        disabled={isBusy}
                      >
                        <HiOutlinePencil size={16} />
                      </Button>
                      <Button
                        variant="icon"
                        aria-label={t("browserVaults.delete", { name: vault.displayName })}
                        onClick={() => setConfirmDeleteId(vault.id)}
                        disabled={isBusy}
                      >
                        <HiOutlineTrash size={16} />
                      </Button>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>

        {storage && (
          <div className="flex items-center justify-between gap-3 text-ui-caption text-fg-muted">
            <span>
              {storage.quota !== null
                ? t("browserVaults.usingOf", { used: formatBytes(storage.usage), quota: formatBytes(storage.quota) })
                : t("browserVaults.using", { used: formatBytes(storage.usage) })}
              {" · "}
              {storage.persisted ? t("browserVaults.kept") : t("browserVaults.mayClear")}
            </span>
            {!storage.persisted && (
              <Button variant="tertiary" className="shrink-0" onClick={() => void keepData()} disabled={isBusy}>
                {t("browserVaults.keepData")}
              </Button>
            )}
          </div>
        )}
      </div>
    </DialogModal>
  );
}
