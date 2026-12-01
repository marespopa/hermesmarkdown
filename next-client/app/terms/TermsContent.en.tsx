import LegalPage, { LegalSection } from "@/app/components/LegalPage/LegalPage";
import TextLink from "@/app/components/TextLink";

// The terms of service in English. The German text (TermsContent.de.tsx)
// says the same; change both together.
export default function TermsContentEn() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="Transparency and accountability are core to the HermesMarkdown philosophy. These terms outline our mutual commitment to a fair and open workspace."
      labels={{ back: "← Back", updated: "Last Updated: November 30, 2026", contact: "Contact", related: "Related pages" }}
      related={[
        { href: "/privacy-policy", label: "Privacy Policy" },
        { href: "/contact", label: "Contact" },
      ]}
    >
      <LegalSection title="Acceptance of Terms">
        <p className="text-lg">
          By accessing and using www.hermesmarkdown.com and the HermesMarkdown Service, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Service.
        </p>
      </LegalSection>

      <LegalSection title="1. The Service">
        <h3 className="text-ui-title-3 font-semibold">1.1 Service Description</h3>
        <p>
          HermesMarkdown is a local-first Markdown editor tool designed to facilitate transparent and efficient writing. The &quot;Service&quot; includes all functionalities, APIs, and tools offered through our platform.
        </p>

        <h3 className="text-ui-title-3 font-semibold">1.2 Modifications</h3>
        <p>
          We reserve the right to modify or discontinue any feature of the Service at any time. Significant changes to core functionality will be announced on our Site or through the Service.
        </p>
      </LegalSection>

      <LegalSection title="2. User Responsibility">
        <p>
          You are responsible for your use of the Service and for any content you create. Because HermesMarkdown is a local-first application, you are solely responsible for the backup and security of your Markdown files stored on your local device.
        </p>
        <p>
          You must be at least 16 years old to use the Service. We reserve the right to request proof of age to ensure compliance.
        </p>
      </LegalSection>

      <LegalSection title="3. Cookies">
        <p>
          The Service uses no tracking cookies. Its only cookie remembers the language you pick. See our <TextLink href="/privacy-policy">Privacy Policy</TextLink> for details on that cookie and the analytics we use.
        </p>
      </LegalSection>

      <LegalSection title="4. Liability & Disclaimers">
        <p>
          HERMESMARKDOWN AND ITS CREATOR, MARES POPA, BEAR NO RESPONSIBILITY FOR DATA LOSS, SECURITY BREACHES ON YOUR LOCAL DEVICE, OR THE OPERABILITY OF THIRD-PARTY SERVICES. THE SERVICE IS PROVIDED &quot;AS IS&quot; WITHOUT WARRANTIES OF ANY KIND.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
