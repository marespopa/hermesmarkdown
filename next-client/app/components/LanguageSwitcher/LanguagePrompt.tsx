"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSetAtom } from "jotai";
import toast from "react-hot-toast";
import { IoClose } from "react-icons/io5";
import Button from "@/app/components/Button/Button.component";
import { atom_locale, readLocaleChoice, setLocaleCookie, type LocaleChoice } from "@/app/atoms/locale-atoms";
import { GERMAN_PUBLISHED, browserLocale } from "@/app/i18n/config";

// Always in German: it's offered to German readers on the English page.
const PROMPT = { text: "Auf Deutsch lesen?", action: "Deutsch", dismiss: "Nein danke" };
const PROMPT_ID = "language-prompt";

/** Whether to offer German: the reader picked it before, or picked nothing and their browser prefers it. */
export function shouldOfferGerman(choice: LocaleChoice, languages: readonly string[] | undefined): boolean {
  if (choice === "de") return true;
  return choice === "auto" && browserLocale(languages) === "de";
}

// The English home page's quiet offer of the German one, instead of a
// redirect: a small toast after the page has painted, so nothing shifts.
// "Deutsch" saves the pick and moves to /de; × saves English, and the offer
// never comes back. Left alone, it fades and is offered again next visit.
export default function LanguagePrompt() {
  const router = useRouter();
  const setChoice = useSetAtom(atom_locale);

  useEffect(() => {
    if (!GERMAN_PUBLISHED || !shouldOfferGerman(readLocaleChoice(), navigator.languages)) return;
    toast(
      (shown) => (
        <span lang="de" className="flex items-center gap-2">
          <span>{PROMPT.text}</span>
          <Button
            variant="tertiary"
            className="!h-7 !px-2 text-accent"
            onClick={() => {
              toast.dismiss(shown.id);
              setChoice("de");
              setLocaleCookie("de");
              router.push("/de", { scroll: false });
            }}
          >
            {PROMPT.action}
          </Button>
          <Button
            variant="icon-small"
            aria-label={PROMPT.dismiss}
            title={PROMPT.dismiss}
            onClick={() => {
              toast.dismiss(shown.id);
              setChoice("en");
              setLocaleCookie("en");
            }}
          >
            <IoClose size={14} aria-hidden="true" />
          </Button>
        </span>
      ),
      { id: PROMPT_ID, duration: 10000 },
    );
    return () => toast.dismiss(PROMPT_ID);
  }, [router, setChoice]);

  return null;
}
