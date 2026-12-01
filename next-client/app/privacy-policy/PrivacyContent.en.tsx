import LegalPage, { LegalSection } from "@/app/components/LegalPage/LegalPage";

// The privacy policy in English. The German text (PrivacyContent.de.tsx)
// says the same; change both together.
export default function PrivacyContentEn() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="At HermesMarkdown, we believe that your thoughts should remain private. Our commitment to a local-first architecture is the foundation of our privacy model."
      labels={{ back: "← Back", updated: "Last Updated: November 30, 2026", contact: "Contact", related: "Related pages" }}
      related={[
        { href: "/terms", label: "Terms of Service" },
        { href: "/contact", label: "Contact" },
      ]}
    >
      <LegalSection title="Introduction">
        <p className="text-lg">
          This Privacy Policy describes how HermesMarkdown (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) handles your information. Unlike traditional SaaS tools, HermesMarkdown is built as a <strong>local-first</strong> application. This means your data primarily lives on your device, not on our servers.
        </p>
      </LegalSection>

      <LegalSection title="Data Collection & Storage">
        <h3 className="text-ui-title-3 font-semibold">User Content (Markdown Files)</h3>
        <p>
          HermesMarkdown does not store, transmit, or have access to your Markdown files, notes, or vaults. When you open a local folder as a Vault, the application interacts with your file system directly through your browser&apos;s File System Access API. Your content never leaves your machine, except for text you send to an AI provider (see AI Features below).
        </p>

        <h3 className="text-ui-title-3 font-semibold">AI Features (Optional)</h3>
        <p>
          AI is off until you add your own API key. The key is kept in your browser. When you use an AI feature, the text you send and your key pass through the HermesMarkdown server, which forwards them to the provider you chose (Anthropic, Google or another) for that one request. HermesMarkdown does not store the text, the reply or the key. A local Ollama model is called straight from your browser, with no request to our server. The provider handles your text under its own terms.
        </p>

        <h3 className="text-ui-title-3 font-semibold">Local Storage</h3>
        <p>
          We use <code>localStorage</code> and <code>IndexedDB</code> within your browser to store application settings (like theme, font, language, and editor preferences) and to maintain the list of Vault handles you have authorized. This data is local to your browser and is not synchronized with any external database.
        </p>
      </LegalSection>

      <LegalSection title="Third-Party Services">
        <p>
          To help us understand how users interact with our marketing site and to improve the product, we use a minimal, privacy-focused analytics provider:
        </p>
        <ul>
          <li>
            <strong>LiteAnalytics</strong>: We use LiteAnalytics to count basic page views and referrers. We send only the page&apos;s path (for example, <code>/editor</code>) and the referring site&apos;s address, never the query string, so the names of your notes, folders and tags are never sent. LiteAnalytics is designed to be privacy-friendly; it does not use cookies, does not track unique users across sessions, and does not collect personally identifiable information (PII).
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>
          HermesMarkdown sets one cookie of its own, and only when you pick a language with the language switcher: <code>locale</code>, which holds just the language code (<code>en</code> or <code>de</code>) so the site shows your language on your next visit. It is first-party, contains no personal data, is not used for tracking, advertising, or session management, and expires after one year. Our analytics provider, LiteAnalytics, is cookieless by design.
        </p>
      </LegalSection>

      <LegalSection title="Your Rights">
        <p>
          Since we do not collect or store your personal data or content, there is no data for us to &quot;export&quot; or &quot;delete&quot; upon request. You have full control over your data because you own the physical files on your device.
        </p>
      </LegalSection>

      <LegalSection title="Changes to This Policy">
        <p>
          We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the &quot;Last Updated&quot; date.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
