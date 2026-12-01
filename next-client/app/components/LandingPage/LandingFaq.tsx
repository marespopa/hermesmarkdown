import TextLink from "@/app/components/TextLink/TextLink.component";
import { useTranslations } from "next-intl";
import { LANDING_ALTERNATIVES_HREF, LANDING_GUIDES_HREF, type LandingFaq as Faq } from "./landing-content";
import { H2, SECTION } from "./landing-styles";

/** The FAQ, each answer folded under its question (native details, so it opens by keyboard), and the guide links. */
export default function LandingFaq() {
  const t = useTranslations("landing.faq");
  const items = t.raw("items") as Faq[];
  return (
    <section className={SECTION} aria-labelledby="landing-faq">
      <div className="mx-auto w-full max-w-3xl">
        <h2 id="landing-faq" className={H2}>
          {t("heading")}
        </h2>
        <div className="mt-12 border-t border-edge-subtle">
          {items.map(({ q, a }) => (
            <details key={q} className="group border-b border-edge-subtle">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <span
                  aria-hidden="true"
                  className="text-xl font-normal text-fg-muted transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                >
                  {"+"}
                </span>
              </summary>
              <p className="pb-6 leading-relaxed text-fg-muted">{a}</p>
            </details>
          ))}
        </div>
        <p className="mt-10 text-ui-footnote text-fg-muted">
          {t.rich("newToMarkdown", {
            markdownEditor: (chunks) => <TextLink href="/markdown-editor">{chunks}</TextLink>,
            tools: (chunks) => <TextLink href="/tools">{chunks}</TextLink>,
            docs: (chunks) => <TextLink href="/documentation">{chunks}</TextLink>,
          })}
        </p>
        <p className="mt-3 text-ui-footnote text-fg-muted">
          {t.rich("comingFrom", {
            alternatives: (chunks) => <TextLink href={LANDING_ALTERNATIVES_HREF}>{chunks}</TextLink>,
            guides: (chunks) => <TextLink href={LANDING_GUIDES_HREF}>{chunks}</TextLink>,
          })}
        </p>
      </div>
    </section>
  );
}
