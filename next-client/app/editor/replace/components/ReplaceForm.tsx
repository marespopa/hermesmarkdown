"use client";

import { useTranslations } from "next-intl";
import Button, { SEGMENT_TRACK_CLASS } from "@/app/components/Button";
import { BareInput, FIELD_CLASS } from "@/app/components/Input";
import Toggle from "@/app/components/Toggle";
import type { ReplacePrefs } from "@/app/atoms/replace-atoms";

interface Props {
  find: string;
  replaceWith: string;
  prefs: ReplacePrefs;
  onFind: (value: string) => void;
  onReplaceWith: (value: string) => void;
  onPrefs: (prefs: ReplacePrefs) => void;
  /** The Replace button's label and state. */
  label: string;
  disabled: boolean;
  busy: boolean;
  onReplace: () => void;
}

// Each named by `pages.replace.options.<key>`.
const OPTIONS = ["matchCase", "wholeWord", "regex"] as const;

// The fields of Replace in Files: Find and Replace with, the three match
// options, Include code files, and the Replace button. Stateless.
export default function ReplaceForm({ find, replaceWith, prefs, onFind, onReplaceWith, onPrefs, label, disabled, busy, onReplace }: Props) {
  const t = useTranslations("pages.replace");
  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!disabled) onReplace();
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <BareInput
          autoFocus
          value={find}
          onChange={(event) => onFind(event.target.value)}
          placeholder={t("find")}
          aria-label={t("find")}
          spellCheck={false}
          className={`${FIELD_CLASS} w-full`}
        />
        <BareInput
          value={replaceWith}
          onChange={(event) => onReplaceWith(event.target.value)}
          placeholder={t("replaceWith")}
          aria-label={t("replaceWith")}
          spellCheck={false}
          className={`${FIELD_CLASS} w-full`}
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className={`inline-flex ${SEGMENT_TRACK_CLASS}`}>
          {OPTIONS.map((key) => (
            <Button
              key={key}
              variant="segment"
              aria-pressed={prefs[key]}
              onClick={() => onPrefs({ ...prefs, [key]: !prefs[key] })}
              className="h-8 rounded-lg px-3"
            >
              {t(`options.${key}`)}
            </Button>
          ))}
        </div>
        <span className="flex items-center gap-2 text-ui-footnote text-fg-muted">
          <Toggle active={prefs.includeCode} onChange={(includeCode) => onPrefs({ ...prefs, includeCode })} label={t("includeCode")} />
          {t("includeCode")}
        </span>
      </div>
      <Button type="submit" variant="primary" isDisabled={disabled} aria-busy={busy || undefined} className="w-full sm:w-auto">
        {label}
      </Button>
    </form>
  );
}
