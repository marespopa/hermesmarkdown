"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { HiOutlineRefresh } from "react-icons/hi";
import Button from "@/app/components/Button";
import { MAX_PREVIEW_MATCHES } from "@/app/workers/replace-search";

const NOTE = "text-ui-footnote text-fg-muted";
const SLOW_MS = 150;

interface Props {
  /** The Find field has text. */
  searching: boolean;
  scanning: boolean;
  scanned: number;
  total: number;
  matchCount: number;
  fileCount: number;
  capped: boolean;
  invalid: boolean;
  stalled: boolean;
  hasPrivate: boolean;
  /** The last replace, offered for Undo until the next one. */
  banner: { matches: number; files: number } | null;
  onUndo: () => void;
  undoing: boolean;
}

// "Searching… N of M files", after 150 ms so a quick scan shows nothing.
function ScanStatus({ scanned, total }: { scanned: number; total: number }) {
  const t = useTranslations("pages.replace");
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(timer);
  }, []);
  if (!slow) return null;
  return (
    <span role="status" className="inline-flex items-center gap-1.5 text-ui-caption text-fg-muted">
      <HiOutlineRefresh aria-hidden="true" size={13} className="shrink-0 animate-spin motion-reduce:animate-none" />
      <span className="tabular-nums">{t("searching", { scanned, total })}</span>
    </span>
  );
}

// Above the previews: what was found, how far the scan got, why Replace is
// unavailable (too many matches, bad pattern, stalled pattern), the private
// notes note, and the banner with Undo after a replace.
export default function ReplaceSummary({ searching, scanning, scanned, total, matchCount, fileCount, capped, invalid, stalled, hasPrivate, banner, onUndo, undoing }: Props) {
  const t = useTranslations("pages.replace");
  let message: string | null = null;
  if (!searching) message = t("typeToFind");
  else if (invalid) message = t("invalid");
  else if (stalled) message = t("stalled");
  else if (capped) message = t("capped", { max: MAX_PREVIEW_MATCHES });

  return (
    <div className="space-y-2">
      {banner && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-edge-subtle bg-fill px-3 py-2" role="status">
          <p className="min-w-0 flex-1 text-ui-footnote text-fg">
            {t("replaced", { matches: banner.matches, files: banner.files })}
          </p>
          <Button variant="secondary" onClick={onUndo} isDisabled={undoing} className="shrink-0">{t("undo")}</Button>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {searching && !invalid && !stalled && (
          <p className={NOTE}>
            {t("found", { matches: matchCount, files: fileCount })}
          </p>
        )}
        {scanning && searching && <ScanStatus scanned={scanned} total={total} />}
      </div>
      {message && <p className={NOTE}>{message}</p>}
      {hasPrivate && <p className="text-ui-caption text-fg-faint">{t("privateSkipped")}</p>}
    </div>
  );
}
