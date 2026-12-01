"use client";

import { useAtom, useSetAtom } from "jotai";
import { useTranslations } from "next-intl";
import { useState } from "react";
import toast from "react-hot-toast";
import {
  atom_activeFileHandle,
  atom_activeFilePath,
  atom_content,
  atom_fileConflict,
  atom_fileLastModified,
  atom_lastSavedContent,
  atom_openFiles,
} from "@/app/atoms/atoms";
import Button from "@/app/components/Button";
import DialogModal from "@/app/components/DialogModal/DialogModal";
import Textarea from "@/app/components/Input/Textarea.component";
import { useFileSystem } from "@/app/hooks/use-file-system";
import {
  countMergeConflicts,
  resolveMergeConflicts,
  threeWayMerge,
} from "../utils/three-way-merge";

export default function ConflictDialog() {
  const t = useTranslations("editor.conflict");
  const [activeFileHandle] = useAtom(atom_activeFileHandle);
  const [conflict, setConflict] = useAtom(atom_fileConflict);
  const [content, setContent] = useAtom(atom_content);
  const [lastSavedContent, setLastSavedContent] = useAtom(atom_lastSavedContent);
  const [, setFileLastModified] = useAtom(atom_fileLastModified);
  const [activePath] = useAtom(atom_activeFilePath);
  const setOpenFiles = useSetAtom(atom_openFiles);
  const { saveFile } = useFileSystem();
  const [isMergeOpen, setIsMergeOpen] = useState(false);
  const [mergedText, setMergedText] = useState("");

  if (!conflict) return null;

  const startMerge = () => {
    setMergedText(threeWayMerge(lastSavedContent, content, conflict.remoteContent));
    setIsMergeOpen(true);
  };

  const reload = async () => {
    if (!activeFileHandle) return;
    try {
      const file = await activeFileHandle.getFile();
      const incoming = await file.text();
      setContent(incoming);
      setLastSavedContent(incoming);
      setFileLastModified(file.lastModified);
      setConflict(null);
    } catch (error) {
      console.error("Failed to reload externally modified file:", error);
      toast.error(t("reloadFailed"));
    }
  };

  const keepCurrent = async () => {
    if (!activeFileHandle) return;
    try {
      const file = await activeFileHandle.getFile();
      setFileLastModified(file.lastModified);
      setConflict(null);
    } catch (error) {
      console.error("Failed to keep current changes:", error);
      toast.error(t("accessFailed"));
    }
  };

  const saveMerged = async () => {
    if (!activeFileHandle) return;
    if (countMergeConflicts(mergedText) > 0) {
      toast.error(t("resolveAll"));
      return;
    }

    const saved = await saveFile(mergedText, activeFileHandle);
    if (!saved) return;

    setContent(mergedText);
    setLastSavedContent(mergedText);
    setConflict(null);
    setIsMergeOpen(false);
    if (activePath) {
      setOpenFiles((files) => ({
        ...files,
        [activePath]: { ...files[activePath], snapshots: [] },
      }));
    }
    toast.success(t("merged"));
  };

  const unresolvedCount = countMergeConflicts(mergedText);

  return (
    <DialogModal
      isOpened
      onClose={() => undefined}
      hideCloseButton
      styles="max-w-6xl"
      ariaLabelledBy="conflict-dialog-title"
    >
      <div className="space-y-4">
        <div>
          <h3 id="conflict-dialog-title" className="text-xl font-semibold">
            {t("title")}
          </h3>
          <p className="text-ui-footnote">
            {t("intro")}
          </p>
        </div>

        {!isMergeOpen ? (
          <div className="grid gap-3 sm:grid-cols-3">
            <Button variant="secondary" onClick={reload} className="min-h-24 text-left">
              <span className="block font-bold">{t("acceptIncoming")}</span>
              <span className="text-ui-footnote font-normal">{t("acceptIncomingHint")}</span>
            </Button>
            <Button variant="secondary" onClick={keepCurrent} className="min-h-24 text-left">
              <span className="block font-bold">{t("keepCurrent")}</span>
              <span className="text-ui-footnote font-normal">{t("keepCurrentHint")}</span>
            </Button>
            <Button variant="primary" onClick={startMerge} className="min-h-24 text-left">
              <span className="block font-bold">{t("merge")}</span>
              <span className="text-ui-footnote font-normal">{t("mergeHint")}</span>
            </Button>
          </div>
        ) : (
          <>
            <div className="grid gap-3 lg:grid-cols-3">
              <Preview label={t("current")} content={content} />
              <Preview label={t("incoming")} content={conflict.remoteContent} />
              <Preview label={t("base")} content={lastSavedContent} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-ui-footnote">
                {unresolvedCount === 0 ? t("allResolved") : t("unresolved", { count: unresolvedCount })}
              </span>
              {unresolvedCount > 0 && (
                <>
                  <Button variant="tertiary" onClick={() => setMergedText((text) => resolveMergeConflicts(text, "current"))}>
                    {t("acceptAllCurrent")}
                  </Button>
                  <Button variant="tertiary" onClick={() => setMergedText((text) => resolveMergeConflicts(text, "incoming"))}>
                    {t("acceptAllIncoming")}
                  </Button>
                </>
              )}
            </div>
            <Textarea
              name="merged-content"
              label={t("result")}
              value={mergedText}
              handleChange={(event) => setMergedText(event.target.value)}
              className="font-mono"
              rows={16}
              spellCheck={false}
            />
            <div className="flex gap-2">
              <Button variant="primary" onClick={saveMerged} disabled={unresolvedCount > 0}>
                {t("complete")}
              </Button>
              <Button variant="secondary" onClick={() => setIsMergeOpen(false)}>
                {t("back")}
              </Button>
            </div>
          </>
        )}
      </div>
    </DialogModal>
  );
}

function Preview({ label, content }: { label: string; content: string }) {
  return (
    <section aria-label={label} className="min-w-0 rounded-lg border border-edge-subtle">
      <h4 className="border-b border-edge-subtle px-3 py-2 text-sm font-semibold">{label}</h4>
      <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-words p-3 text-xs">{content}</pre>
    </section>
  );
}
