import { createTranslator } from "next-intl";
import { allMessages, EN_APP_MESSAGES, COMMON_MESSAGES, type Messages } from "@/messages";
import { DEFAULT_LOCALE, type Locale } from "./config";
import type { Translator } from "./translator";

// The app's words for code outside React: plain modules that raise a toast
// or a dialog, and CodeMirror's widgets and panels, which draw DOM without
// hooks. `CustomProviders` keeps it in step with the language the app shows
// (`setAppLanguage`), so `appT("editor")("…")` reads the same messages as
// `useTranslations("editor")` does. Before any provider has run (tests,
// server code) it speaks English.

type Namespace = keyof Messages;

let current: { locale: Locale; messages: Partial<Messages> } = {
  locale: DEFAULT_LOCALE,
  messages: { ...COMMON_MESSAGES.en, ...EN_APP_MESSAGES },
};
let version = 0;
const cache = new Map<string, unknown>();
const listeners = new Set<() => void>();

/** Called by CustomProviders with the messages it gives React. */
export function setAppLanguage(locale: Locale, messages: Partial<Messages>) {
  if (current.locale === locale && current.messages === messages) return;
  current = { locale, messages };
  version += 1;
  cache.clear();
  // Called during a render: listeners (an editor redraw) run just after it.
  queueMicrotask(() => listeners.forEach((listener) => listener()));
}

/** The app's language now. */
export function appLocale(): Locale {
  return current.locale;
}

/** A translator for `namespace` in the app's language now. */
export function appT<N extends Namespace>(namespace: N): Translator<N> {
  const key = `${version}:${namespace}`;
  let translator = cache.get(key);
  if (!translator) {
    translator = createTranslator({ locale: current.locale, messages: current.messages as Messages, namespace });
    cache.set(key, translator);
  }
  return translator as Translator<N>;
}

/** Runs `listener` whenever the app's language changes (CodeMirror redraws its widgets). Returns an unsubscribe. */
export function onAppLanguageChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Every message in `locale`, for tests that switch the module translator. */
export function setAppLanguageForTest(locale: Locale) {
  setAppLanguage(locale, allMessages(locale));
}
