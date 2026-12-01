"use client";

import ProductHuntBadge from "./components/ProductHuntBadge";
import ToolsCafeBadge from "./components/ToolsCafeBadge";
import ClientOnly from "../ClientOnly";
import packageJson from "@/package.json";
import { TOOLS, toolPath } from "@/app/tools/content/tools";
import TextLink from "@/app/components/TextLink";
import { ALTERNATIVES, alternativePath } from "@/app/alternatives/content";
import { GUIDES, guideHeadline, guidePath } from "@/app/guides/content";
import { useLocale, useTranslations } from "next-intl";
import LanguageSwitcher from "@/app/components/LanguageSwitcher/LanguageSwitcher";
import { hasGermanTwin, localizedPath, type Locale } from "@/app/i18n/config";

export default function Footer() {
  const t = useTranslations("common");
  const locale = useLocale() as Locale;
  // A page with a version in the reader's language links there; others stay English.
  const href = (path: string) => (hasGermanTwin(path) ? localizedPath(path, locale) : path);
  return (
    <ClientOnly>
      <footer
        data-testid="GlobalFooter"
        className="pt-16 md:pt-24 pb-10 md:pb-12 bg-neutral-900 dark:bg-neutral-950 text-ink-dark border-t border-white/5 font-sans selection:bg-sage/40 selection:text-white"
      >
        <div className="container max-w-screen-xl">
          <div className="flex flex-col md:flex-row justify-between w-full items-start gap-12 md:gap-8">
            <div className="flex flex-col gap-6 max-w-sm">
              <div className="space-y-2">
                <span className="text-ui-title-2 font-bold tracking-tight">{t("brand")}</span>
                <p className="text-ui-subhead text-neutral-400 leading-relaxed">
                  {t("footer.tagline")}
                </p>
              </div>
              <div className="text-ui-footnote uppercase tracking-[0.2em] font-bold text-neutral-400">
                {t.rich("footer.madeWith", {
                  heart: (chunks) => <span className="text-red-500">{chunks}</span>,
                  author: (chunks) => (
                    <TextLink href="https://www.marespopa.com/" variant="quiet" className="underline underline-offset-4">
                      {chunks}
                    </TextLink>
                  ),
                })}
              </div>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-12 gap-y-12 md:gap-x-16">
               <div className="flex flex-col gap-4">
                  <h3 className="text-ui-footnote uppercase tracking-[0.3em] font-bold text-neutral-400">{t("footer.product")}</h3>
                  <ul className="flex flex-col gap-2 text-ui-subhead font-medium">
                    <li><TextLink href="/editor" variant="quiet">{t("footer.editor")}</TextLink></li>
                    <li><TextLink href="/documentation" variant="quiet">{t("footer.documentation")}</TextLink></li>
                    <li><TextLink href="/markdown-editor" variant="quiet">{t("footer.whatIsMarkdownEditor")}</TextLink></li>
                    <li><TextLink href="/what-is-hermes-md" variant="quiet">{t("footer.hermesVsAgent")}</TextLink></li>
                    <li><TextLink href="/tools" variant="quiet">{t("footer.freeTools")}</TextLink></li>
                    {TOOLS.map((tool) => (
                      <li key={tool.slug}><TextLink href={toolPath(tool)} variant="quiet">{tool.name}</TextLink></li>
                    ))}
                    <li>
                      <TextLink
                        href="https://github.com/marespopa/hermesmarkdown/issues"
                        variant="quiet"
                      >
                        {t("footer.issues")}
                      </TextLink>
                    </li>
                  </ul>
               </div>

               <div className="flex flex-col gap-4">
                  <h3 className="text-ui-footnote uppercase tracking-[0.3em] font-bold text-neutral-400">{t("footer.alternatives")}</h3>
                  <ul className="flex flex-col gap-2 text-ui-subhead font-medium">
                    <li><TextLink href="/alternatives" variant="quiet">{t("footer.allAlternatives")}</TextLink></li>
                    {ALTERNATIVES.map((entry) => (
                      <li key={entry.slug}><TextLink href={alternativePath(entry)} variant="quiet">{t("footer.versus", { name: entry.competitor })}</TextLink></li>
                    ))}
                  </ul>
               </div>

               <div className="flex flex-col gap-4">
                  <h3 className="text-ui-footnote uppercase tracking-[0.3em] font-bold text-neutral-400">{t("footer.guides")}</h3>
                  <ul className="flex flex-col gap-2 text-ui-subhead font-medium">
                    <li><TextLink href="/guides" variant="quiet">{t("footer.allGuides")}</TextLink></li>
                    {GUIDES.map((entry) => (
                      <li key={entry.slug}><TextLink href={guidePath(entry)} variant="quiet">{guideHeadline(entry)}</TextLink></li>
                    ))}
                  </ul>
               </div>

               <div className="flex flex-col gap-4">
                  <h3 className="text-ui-footnote uppercase tracking-[0.3em] font-bold text-neutral-400">{t("footer.legal")}</h3>
                  <ul className="flex flex-col gap-2 text-ui-subhead font-medium">
                    <li><TextLink href={href("/privacy-policy")} variant="quiet">{t("footer.privacy")}</TextLink></li>
                    <li><TextLink href={href("/terms")} variant="quiet">{t("footer.terms")}</TextLink></li>
                  </ul>
               </div>

               <div className="flex flex-col gap-4 col-span-2 sm:col-span-1">
                  <h3 className="text-ui-footnote uppercase tracking-[0.3em] font-bold text-neutral-400">{t("footer.social")}</h3>
                  <div className="flex flex-col gap-4">
                    <ProductHuntBadge />
                    <ToolsCafeBadge />
                    <TextLink href="/contact" variant="quiet" className="text-ui-subhead font-medium">{t("footer.contact")}</TextLink>
                    <TextLink
                      href="https://github.com/marespopa/hermesmarkdown"
                      variant="quiet" className="text-ui-subhead font-medium"
                    >
                      {t("footer.source")}
                    </TextLink>
                  </div>
               </div>
            </div>
          </div>
          
          <div className="mt-16 pt-8 border-t border-white/5 flex flex-row flex-wrap justify-between items-baseline gap-x-6 gap-y-2">
             <span className="text-ui-footnote uppercase tracking-[0.2em] font-bold text-neutral-400">{t("footer.rights", { year: new Date().getFullYear() })}</span>
             <span className="flex items-center gap-4 shrink-0">
               <LanguageSwitcher direction="up" triggerClassName="!text-neutral-300 hover:!text-white hover:!bg-white/10" />
               <span className="text-ui-caption uppercase tracking-[0.15em] font-bold text-neutral-400">{t("footer.version", { version: packageJson.version })}</span>
             </span>
          </div>
        </div>
      </footer>
    </ClientOnly>
  );
}
