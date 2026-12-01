import type { ReactElement, ReactNode } from "react";
import { render, renderHook, type RenderHookOptions, type RenderOptions } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { allMessages } from "@/messages";
import type { Locale } from "./config";

/** A wrapper giving components the site's messages, as the page providers do. */
export function IntlWrapper({ locale = "en", children }: { locale?: Locale; children: ReactNode }) {
  return (
    <NextIntlClientProvider locale={locale} messages={allMessages(locale)}>
      {children}
    </NextIntlClientProvider>
  );
}

/** render() with the messages for `locale` (English by default). */
export function renderWithIntl(ui: ReactElement, { locale = "en", ...options }: RenderOptions & { locale?: Locale } = {}) {
  return render(ui, {
    ...options,
    wrapper: ({ children }) => {
      const Outer = options.wrapper;
      const inner = <IntlWrapper locale={locale}>{children}</IntlWrapper>;
      return Outer ? <Outer>{inner}</Outer> : inner;
    },
  });
}

/** renderHook() with the messages for `locale` (English by default). */
export function renderHookWithIntl<Result, Props>(
  hook: (props: Props) => Result,
  { locale = "en", ...options }: RenderHookOptions<Props> & { locale?: Locale } = {},
) {
  return renderHook(hook, {
    ...options,
    wrapper: ({ children }: { children: ReactNode }) => {
      const Outer = options.wrapper;
      const inner = <IntlWrapper locale={locale}>{children}</IntlWrapper>;
      return Outer ? <Outer>{inner}</Outer> : inner;
    },
  });
}
