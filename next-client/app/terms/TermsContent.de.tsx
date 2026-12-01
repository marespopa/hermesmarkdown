import LegalPage, { LegalSection } from "@/app/components/LegalPage/LegalPage";
import TextLink from "@/app/components/TextLink";

// Die Nutzungsbedingungen auf Deutsch. Says the same as the English text
// (TermsContent.en.tsx); change both together. Draft until a native speaker
// has reviewed it (GERMAN_PUBLISHED in app/i18n/config.ts).
export default function TermsContentDe() {
  return (
    <LegalPage
      lang="de"
      title="Nutzungsbedingungen"
      intro="Transparenz und Verantwortung gehören zum Kern von HermesMarkdown. Diese Bedingungen beschreiben unsere gegenseitige Verpflichtung zu einem fairen und offenen Arbeitsumfeld."
      labels={{ back: "← Zurück", updated: "Zuletzt aktualisiert: 30. November 2026", contact: "Kontakt", related: "Verwandte Seiten" }}
      related={[
        { href: "/de/privacy-policy", label: "Datenschutzerklärung" },
        { href: "/contact", label: "Kontakt (Englisch)" },
      ]}
    >
      <LegalSection title="Annahme der Bedingungen">
        <p className="text-lg">
          Indem du www.hermesmarkdown.com und den Dienst HermesMarkdown aufrufst und nutzt, erklärst du dich mit diesen Nutzungsbedingungen einverstanden. Wenn du ihnen nicht zustimmst, nutze den Dienst bitte nicht.
        </p>
      </LegalSection>

      <LegalSection title="1. Der Dienst">
        <h3 className="text-ui-title-3 font-semibold">1.1 Beschreibung des Dienstes</h3>
        <p>
          HermesMarkdown ist ein Local-first-Markdown-Editor für transparentes und effizientes Schreiben. Der „Dienst“ umfasst alle Funktionen, APIs und Tools, die über unsere Plattform angeboten werden.
        </p>

        <h3 className="text-ui-title-3 font-semibold">1.2 Änderungen</h3>
        <p>
          Wir behalten uns vor, Funktionen des Dienstes jederzeit zu ändern oder einzustellen. Wesentliche Änderungen an Kernfunktionen kündigen wir auf unserer Website oder im Dienst an.
        </p>
      </LegalSection>

      <LegalSection title="2. Verantwortung der Nutzer">
        <p>
          Du bist für deine Nutzung des Dienstes und für alle Inhalte verantwortlich, die du erstellst. Da HermesMarkdown eine Local-first-Anwendung ist, bist allein du für die Sicherung und Sicherheit deiner Markdown-Dateien auf deinem Gerät verantwortlich.
        </p>
        <p>
          Du musst mindestens 16 Jahre alt sein, um den Dienst zu nutzen. Wir behalten uns vor, einen Altersnachweis zu verlangen.
        </p>
      </LegalSection>

      <LegalSection title="3. Cookies">
        <p>
          Der Dienst verwendet keine Tracking-Cookies. Sein einziges Cookie merkt sich die Sprache, die du wählst. Details zu diesem Cookie und zum Analysedienst findest du in unserer <TextLink href="/de/privacy-policy">Datenschutzerklärung</TextLink>.
        </p>
      </LegalSection>

      <LegalSection title="4. Haftung und Gewährleistungsausschluss">
        <p>
          HERMESMARKDOWN UND SEIN ENTWICKLER, MARES POPA, ÜBERNEHMEN KEINE VERANTWORTUNG FÜR DATENVERLUST, SICHERHEITSVORFÄLLE AUF DEINEM GERÄT ODER DIE FUNKTIONSFÄHIGKEIT VON DIENSTEN DRITTER. DER DIENST WIRD „WIE BESEHEN“ OHNE JEGLICHE GEWÄHRLEISTUNG BEREITGESTELLT.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
