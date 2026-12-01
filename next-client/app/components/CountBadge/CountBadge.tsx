import React from "react";
import { useLocale } from "next-intl";
import { appLocale } from "@/app/i18n/app-translator";

// The one look for a count anywhere in the app: tags and task groups in
// listings, the Tasks header and tabs, the editor's word count. Small,
// tabular, faint, with the language's thousands separators ("1,204" in
// English, "1.204" in German). `floating` is the same text on the page's own
// colour (no border, no chip), for one that sits over content, so text under
// it never shows through.
const INLINE_CLASS = "shrink-0 text-ui-caption font-normal tabular-nums text-fg-faint";
const FLOATING_CLASS = "rounded-md bg-surface px-1.5 py-0.5 text-ui-caption font-normal tabular-nums text-fg-faint";

type Props = Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> & {
  count: number;
  /** The whole text in place of the bare number, with its words ("1.204 Wörter"), from the caller's messages. */
  label?: string;
  variant?: "inline" | "floating";
};

/** `count` with `locale`'s thousands separators; the app's language unless given. */
export function formatCount(count: number, locale: string = appLocale()): string {
  return count.toLocaleString(locale === "de" ? "de-DE" : "en-US");
}

export default function CountBadge({ count, label, variant = "inline", className = "", ...rest }: Props) {
  const locale = useLocale();
  return (
    <span {...rest} className={`${variant === "floating" ? FLOATING_CLASS : INLINE_CLASS} ${className}`}>
      {label ?? formatCount(count, locale)}
    </span>
  );
}
