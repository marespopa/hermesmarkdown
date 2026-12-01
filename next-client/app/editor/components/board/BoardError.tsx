"use client";

import { useTranslations } from "next-intl";
import Button from "@/app/components/Button";

interface BoardErrorProps {
  kind: "conflict" | "invalid";
  onEditAsMarkdown: () => void;
}

export default function BoardError({ kind, onEditAsMarkdown }: BoardErrorProps) {
  const t = useTranslations("pages.boards");
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 pt-[var(--pane-top-room,0px)] text-center">
      <h2 className="text-ui-title-3 text-fg">{t(`${kind}Title`)}</h2>
      <p className="max-w-sm text-ui-footnote text-fg-muted">{t(`${kind}Body`)}</p>
      <Button variant="secondary" onClick={onEditAsMarkdown}>
        {t("editAsMarkdown")}
      </Button>
    </div>
  );
}
