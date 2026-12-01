import type { useTranslations } from "next-intl";

/**
 * A translator for one namespace (what `useTranslations(namespace)` returns),
 * for a plain function that builds words for a component: the component
 * passes its `t` in, so the helper needs no hook and stays testable.
 */
// The namespace parameter is optional, so it's taken without `undefined`.
export type Translator<Namespace extends NonNullable<Parameters<typeof useTranslations>[0]>> = ReturnType<typeof useTranslations<Namespace>>;
