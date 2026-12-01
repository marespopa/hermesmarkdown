"use client";

import React, { useState, useEffect } from "react";
import { useAtom, useAtomValue } from "jotai";
import { useTranslations } from "next-intl";
import { atom_globalDialog } from "@/app/atoms/atoms";
import { atom_fileMetadata } from "@/app/atoms/metadata";
import DialogModal from "./DialogModal";
import Button from "@/app/components/Button";
import Input from "@/app/components/Input";
import { NO_AUTOFILL } from "@/app/components/Input/no-autofill";
import Typeahead from "@/app/components/Typeahead";
import SelectOptionList from "./SelectOptionList";

export default function GlobalDialog() {
  const t = useTranslations("files.dialog");
  const [config] = useAtom(atom_globalDialog);
  const fileMetadata = useAtomValue(atom_fileMetadata);
  const [promptValue, setPromptValue] = useState("");
  const [newFileType, setNewFileType] = useState("note");
  const [newFileTags, setNewFileTags] = useState("");
  const [refsValue, setRefsValue] = useState("");

  const existingTypes = Array.from(
    new Set(Object.values(fileMetadata).map((f) => f.frontmatter?.type).filter(Boolean))
  );
  const allTypes = Array.from(new Set(["note", "article", "project", "person", "meeting", ...existingTypes]));

  const allTags = Array.from(
    new Set(Object.values(fileMetadata).flatMap((f) => f.tags || []))
  ).sort();

  const allFilePaths = Object.keys(fileMetadata).sort();
  useEffect(() => {
    if (config?.type === "prompt") {
      setPromptValue(config.defaultValue || "");
      setRefsValue("");
    }
    if (config?.type === "new-file") {
      setPromptValue("");
      setNewFileType("note");
      setNewFileTags("");
    }
  }, [config]);

  if (!config) return null;

  const handleConfirm = () => {
    if (config.type === "new-file") {
      config.resolve({ name: promptValue, type: newFileType, tags: newFileTags });
    } else if (config.type === "prompt") {
      if (config.allowReferences) {
        const referencePaths = refsValue.split(",").map((s) => s.trim()).filter(Boolean);
        config.resolve({ text: promptValue, referencePaths });
      } else {
        config.resolve(promptValue);
      }
    } else if (config.type === "confirm") {
      config.resolve(true);
    } else {
      config.resolve(undefined);
    }
  };

  const handleCancel = () => {
    if (config.type === "confirm" || config.type === "prompt" || config.type === "new-file") {
      config.resolve(config.type === "confirm" ? false : null);
    } else {
      config.resolve(undefined);
    }
  };

  const isAlert = config.type === "alert";
  const isSelect = config.type === "select";

  return (
    <DialogModal
      isOpened={!!config}
      onClose={handleCancel}
      onConfirm={handleConfirm}
      styles=""
      ariaLabelledBy="dialog-title"
      ariaDescribedBy="dialog-description"
    >
      <div className="space-y-4">
        {config.title && (
          <h3
            id="dialog-title"
            className="text-ui-title-3 font-bold font-mono tracking-tight"
          >
            {config.title}
          </h3>
        )}

        <p
          id="dialog-description"
          className="text-ui-subhead leading-relaxed"
        >
          {config.message}
        </p>

        {config.subtext && (
          <p className="text-ui-caption leading-relaxed text-fg-muted rounded-lg border border-edge-subtle bg-paper-softgray/50 dark:bg-paper-dark-surface/50 px-3 py-2">
            {config.subtext}
          </p>
        )}

        {(config.type === "prompt" || config.type === "new-file") && (
          <div className="py-2 space-y-4">
            <div className="space-y-1.5">
              {config.type === "new-file" && <label className="text-ui-caption font-medium">{t("fileName")}</label>}
              {config.multiline ? (
                <div className="space-y-2">
                  <textarea
                    {...NO_AUTOFILL}
                    aria-label={config.message ?? t("input")}
                    className="w-full min-h-[120px] resize-y rounded-xl border border-edge bg-input-bg dark:bg-paper-dark px-3 py-2.5 text-ui-subhead text-fg placeholder:text-fg-faint focus:outline-none focus:ring-2 focus:ring-sage/40"
                    value={promptValue}
                    onChange={(e) => setPromptValue(e.target.value)}
                    placeholder={t("describe")}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleConfirm();
                    }}
                  />
                  {config.allowReferences && (
                    <Typeahead
                      name="ref-files"
                      label={t("references")}
                      value={refsValue}
                      onChange={setRefsValue}
                      options={allFilePaths}
                      placeholder={t("searchFiles")}
                      allowMultiple
                    />
                  )}
                </div>
              ) : (
                <Input
                  name="dialog-field"
                  value={promptValue}
                  handleChange={(e) => setPromptValue(e.target.value)}
                  placeholder={config.type === "new-file" ? t("fileNameExample") : t("enterValue")}
                  autoFocus
                  selectOnFocus
                />
              )}
            </div>
            
            {config.type === "new-file" && (
              <>
                <Typeahead
                  name="new-file-type"
                  label={t("type")}
                  value={newFileType}
                  onChange={setNewFileType}
                  options={allTypes as string[]}
                  placeholder={t("typeExample")}
                />
                
                <Typeahead
                  name="new-file-tags"
                  label={t("tags")}
                  value={newFileTags}
                  onChange={setNewFileTags}
                  options={allTags}
                  placeholder={t("tagsExample")}
                  allowMultiple
                />
              </>
            )}
          </div>
        )}

        {isSelect && config.options && (
          <SelectOptionList options={config.options} onSelect={(value) => config.resolve(value)} />
        )}

        {!isSelect && (
          <div className="flex flex-col gap-2 pt-4">
            <Button
              variant="primary"
              onClick={handleConfirm}
              className="w-full order-1"
            >
              {config.confirmLabel || (isAlert ? t("okay") : t("confirm"))}
            </Button>
            {!isAlert && (
              <Button
                variant="secondary"
                onClick={handleCancel}
                className="w-full order-2"
              >
                {config.cancelLabel || t("cancel")}
              </Button>
            )}
          </div>
        )}
        {isSelect && (
          <Button
            variant="secondary"
            onClick={handleCancel}
            className="w-full mt-1"
          >
            {t("cancel")}
          </Button>
        )}
      </div>
    </DialogModal>
  );
}
