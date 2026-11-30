import { getRequestConfig } from "next-intl/server";
import { allMessages } from "@/messages";
import { DEFAULT_LOCALE, isLocale } from "./config";

// next-intl's per-request config. Pages always name their locale (the URL
// decides it, never a header or cookie), so every marketing page stays static.
export default getRequestConfig(async ({ locale, requestLocale }) => {
  const requested = locale ?? (await requestLocale);
  const resolved = isLocale(requested) ? requested : DEFAULT_LOCALE;
  return { locale: resolved, messages: allMessages(resolved) };
});
