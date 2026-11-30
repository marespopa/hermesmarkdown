"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useSetAtom } from "jotai";
import { HiCheck } from "react-icons/hi";
import Button from "@/app/components/Button/Button.component";
import { atom_locale, setLocaleCookie } from "@/app/atoms/locale-atoms";
import { LOCALES, LOCALE_NAMES, hasGermanTwin, localizedPath, type Locale } from "@/app/i18n/config";
import { Flag } from "./flags";

interface LanguageSwitcherProps {
  /** Which way the menu opens: down from the header, up from the footer. */
  direction?: "down" | "up";
  className?: string;
  /** Extra classes for the button, e.g. light text on the always-dark footer. */
  triggerClassName?: string;
}

// The site's language picker: a flag and the language code ("EN", "DE") that
// opens a two-row menu, each language named in itself. Picking one saves it
// on this device (localStorage and a first-party cookie) and moves to the
// same page in that language, keeping the scroll position.
export default function LanguageSwitcher({ direction = "down", className = "", triggerClassName = "" }: LanguageSwitcherProps) {
  const t = useTranslations("common.language");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const setChoice = useSetAtom(atom_locale);
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Opening moves focus to the current language, as a native menu does.
  useEffect(() => {
    if (open) itemRefs.current[LOCALES.indexOf(locale)]?.focus();
  }, [open, locale]);

  // A press anywhere else closes the menu.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const choose = (next: Locale) => {
    setChoice(next);
    setLocaleCookie(next);
    close();
    // A page with both versions moves to the other one; an English-only page
    // (docs, tools) stays put, and its header and footer switch with the pick.
    const path = pathname ?? "/";
    if (next !== locale && hasGermanTwin(path)) router.push(localizedPath(path, next), { scroll: false });
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = itemRefs.current;
    const at = items.findIndex((item) => item === document.activeElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      items[(at + step + items.length) % items.length]?.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      items[event.key === "Home" ? 0 : items.length - 1]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
    }
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <Button
        ref={triggerRef}
        variant="small"
        className={triggerClassName}
        aria-label={t("label", { name: LOCALE_NAMES[locale] })}
        title={t("label", { name: LOCALE_NAMES[locale] })}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={onTriggerKeyDown}
        data-testid="language-switcher"
      >
        <Flag locale={locale} />
        <span className="tracking-wide">{locale.toUpperCase()}</span>
      </Button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={t("menu")}
          onKeyDown={onMenuKeyDown}
          className={`absolute right-0 z-50 w-40 rounded-lg glass-panel p-1 animate-in fade-in zoom-in-95 duration-150 motion-reduce:animate-none ${
            direction === "up" ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          {LOCALES.map((option, index) => (
            <Button
              key={option}
              ref={(node: HTMLButtonElement | null) => {
                itemRefs.current[index] = node;
              }}
              variant="menu-row"
              role="menuitemradio"
              aria-checked={option === locale}
              lang={option}
              tabIndex={-1}
              onClick={() => choose(option)}
            >
              <Flag locale={option} />
              <span className="flex-1">{LOCALE_NAMES[option]}</span>
              {option === locale && <HiCheck size={14} aria-hidden="true" className="text-fg-muted" />}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
