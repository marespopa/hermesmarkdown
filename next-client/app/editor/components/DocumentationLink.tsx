"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { HiOutlineBookOpen } from "react-icons/hi";
import TextLink from "@/app/components/TextLink";
import Tooltip from "@/app/components/Tooltip";
import CornerButton from "./CornerButton";

// Documentation entry point of the page bars: a CornerButton, as every
// button of the top-right row, unless `compact`.
export default function DocumentationLink({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("shell.corner");
  if (!compact) return <CornerButton icon={<HiOutlineBookOpen size={14} aria-hidden="true" />} label={t("documentation")} href="/documentation" />;
  return (
    <Tooltip label={t("documentation")} position="bottom" portal>
      <TextLink
        href="/documentation"
        variant="unstyled"
        aria-label={t("documentation")}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-fill hover:text-fg"
      >
        <HiOutlineBookOpen size={18} aria-hidden="true" />
      </TextLink>
    </Tooltip>
  );
}
