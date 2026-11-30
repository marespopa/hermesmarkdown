import type { ReactNode } from "react";
import Link from "next/link";
import PageHero from "@/app/components/PageHero/PageHero";
import TextLink from "@/app/components/TextLink";

const CONTACT_EMAIL = "office@marespopa.com";

const BackgroundGraphics = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 select-none" aria-hidden="true">
    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1000px] bg-sage/[0.05] dark:bg-sage/[0.03] blur-[120px]" />
    <div className="absolute top-[20%] right-[10%] w-[500px] h-[500px] bg-purple-500/[0.03] dark:bg-purple-500/[0.02] rounded-full blur-[100px]" />
    <div className="absolute bottom-[20%] left-[5%] w-[600px] h-[600px] bg-amber-500/[0.02] dark:bg-amber-500/[0.01] rounded-full blur-[120px]" />
  </div>
);

/** The words around a legal page's text, in its language. */
export type LegalPageLabels = {
  back: string;
  updated: string;
  contact: string;
  related: string;
};

interface LegalPageProps {
  title: string;
  intro: string;
  /** The page's language; set on the page when it isn't English. */
  lang?: string;
  labels: LegalPageLabels;
  related: { href: string; label: string }[];
  children: ReactNode;
}

// The frame of the privacy policy and the terms, in every language: hero,
// the text, its date and contact line, and the related pages. Each language
// writes its own text (PrivacyContent.<locale>.tsx, TermsContent.<locale>.tsx).
export default function LegalPage({ title, intro, lang, labels, related, children }: LegalPageProps) {
  return (
    <main lang={lang} className="selection:bg-sage/30 overflow-x-hidden font-sans relative">
      <BackgroundGraphics />
      <div className="container max-w-screen-xl pt-32 pb-32 space-y-32">
        <PageHero showBack backLabel={labels.back} title={title} intro={intro} />

        <section className="prose prose-sm md:prose-base dark:prose-invert max-w-3xl border-t border-black/5 dark:border-white/10 pt-24 space-y-12">
          {children}

          <div className="pt-8 border-t border-black/5 dark:border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-ui-footnote uppercase tracking-widest font-bold opacity-30">
            <span>{labels.updated}</span>
            <TextLink href={`mailto:${CONTACT_EMAIL}`} variant="quiet">{`${labels.contact}: ${CONTACT_EMAIL}`}</TextLink>
          </div>
        </section>

        <nav aria-label={labels.related} className="border-t border-black/5 dark:border-white/10 pt-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] opacity-40">{labels.related}</p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
            {related.map(({ href, label }) => (
              <Link key={href} href={href} className="underline underline-offset-4 hover:text-fg">
                {label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </main>
  );
}

/** One titled part of a legal page. */
export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold tracking-tight uppercase tracking-widest text-sage dark:text-sage text-xs">{title}</h2>
      {children}
    </div>
  );
}
