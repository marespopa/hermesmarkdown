"use client";

import React, { useMemo } from "react";
import { useTranslations } from "next-intl";
import Button from "@/app/components/Button";
import TextLink from "@/app/components/TextLink";
import { lintTemplate } from "@/app/utils/templates/template-lint";

interface TemplateStripProps {
  /** Template name (file name without .md). */
  name: string;
  /** The template's raw text. */
  doc: string;
  /** Opens the field menu at the caret. */
  onAddField: () => void;
}

// One quiet line at the top of a template note ("Editing template: Name"),
// a link to the Templates page (all your templates), an Add field button,
// and plain-language warnings.
export default function TemplateStrip({ name, doc, onAddField }: TemplateStripProps) {
  const t = useTranslations("editor.templateStrip");
  const warnings = useMemo(() => lintTemplate(doc), [doc]);

  return (
    <div className="mb-3 border-b border-edge-subtle pb-1 font-sans text-ui-caption text-fg-muted" aria-label={t("label")}>
      <div className="flex flex-wrap items-center gap-x-2">
        <span className="min-w-0 truncate">
          {t.rich("editing", { name, b: (chunks) => <span className="font-medium text-fg">{chunks}</span> })}
        </span>
        <TextLink
          href="/editor/templates"
          variant="quiet"
          className="ml-auto inline-flex min-h-11 shrink-0 items-center px-2 font-medium"
        >
          {t("page")}
        </TextLink>
        <Button variant="bare" onClick={onAddField} className="min-h-11 shrink-0 px-2 text-sage">
          {t("addField")}
        </Button>
      </div>
      {warnings.length > 0 && (
        <ul className="space-y-0.5 pb-1" aria-label={t("warnings")}>
          {warnings.map((warning) => <li key={warning}>{`⚠ ${warning}`}</li>)}
        </ul>
      )}
    </div>
  );
}
