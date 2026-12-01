import LegalPage, { LegalSection } from "@/app/components/LegalPage/LegalPage";

// Die Datenschutzerklärung auf Deutsch. Says the same as the English text
// (PrivacyContent.en.tsx); change both together. Draft until a native
// speaker has reviewed it (GERMAN_PUBLISHED in app/i18n/config.ts).
export default function PrivacyContentDe() {
  return (
    <LegalPage
      lang="de"
      title="Datenschutzerklärung"
      intro="Bei HermesMarkdown sind wir überzeugt, dass deine Gedanken privat bleiben sollten. Unser Local-first-Ansatz ist die Grundlage unseres Datenschutzes."
      labels={{ back: "← Zurück", updated: "Zuletzt aktualisiert: 30. November 2026", contact: "Kontakt", related: "Verwandte Seiten" }}
      related={[
        { href: "/de/terms", label: "Nutzungsbedingungen" },
        { href: "/contact", label: "Kontakt (Englisch)" },
      ]}
    >
      <LegalSection title="Einleitung">
        <p className="text-lg">
          Diese Datenschutzerklärung beschreibt, wie HermesMarkdown („wir“, „uns“) mit deinen Informationen umgeht. Anders als klassische SaaS-Tools ist HermesMarkdown als <strong>Local-first</strong>-Anwendung gebaut: Deine Daten liegen in erster Linie auf deinem Gerät, nicht auf unseren Servern.
        </p>
      </LegalSection>

      <LegalSection title="Datenerhebung und Speicherung">
        <h3 className="text-ui-title-3 font-semibold">Deine Inhalte (Markdown-Dateien)</h3>
        <p>
          HermesMarkdown speichert deine Markdown-Dateien, Notizen und Vaults nicht, überträgt sie nicht und hat keinen Zugriff darauf. Wenn du einen lokalen Ordner als Vault öffnest, greift die Anwendung über die File System Access API deines Browsers direkt auf dein Dateisystem zu. Deine Inhalte verlassen deinen Rechner nie – außer Text, den du an einen KI-Anbieter sendest (siehe KI-Funktionen unten).
        </p>

        <h3 className="text-ui-title-3 font-semibold">KI-Funktionen (optional)</h3>
        <p>
          KI ist ausgeschaltet, bis du deinen eigenen API-Schlüssel hinzufügst. Der Schlüssel bleibt in deinem Browser. Wenn du eine KI-Funktion nutzt, gehen der gesendete Text und dein Schlüssel über den HermesMarkdown-Server, der sie für genau diese eine Anfrage an den von dir gewählten Anbieter (Anthropic, Google oder einen anderen) weiterleitet. HermesMarkdown speichert weder den Text noch die Antwort noch den Schlüssel. Ein lokales Ollama-Modell wird direkt aus deinem Browser aufgerufen, ohne Anfrage an unseren Server. Der Anbieter verarbeitet deinen Text nach seinen eigenen Bedingungen.
        </p>

        <h3 className="text-ui-title-3 font-semibold">Lokaler Speicher</h3>
        <p>
          Wir nutzen <code>localStorage</code> und <code>IndexedDB</code> in deinem Browser, um Einstellungen der Anwendung (etwa Design, Schriftart, Sprache und Editor-Einstellungen) zu speichern und die Liste der Vaults zu verwalten, für die du den Zugriff erlaubt hast. Diese Daten bleiben lokal in deinem Browser und werden mit keiner externen Datenbank synchronisiert.
        </p>
      </LegalSection>

      <LegalSection title="Dienste von Drittanbietern">
        <p>
          Um zu verstehen, wie unsere Website genutzt wird, und um das Produkt zu verbessern, nutzen wir einen minimalen, datenschutzfreundlichen Analysedienst:
        </p>
        <ul>
          <li>
            <strong>LiteAnalytics</strong>: Wir nutzen LiteAnalytics, um einfache Seitenaufrufe und Verweisquellen zu zählen. Wir senden nur den Pfad der Seite (zum Beispiel <code>/editor</code>) und die Adresse der verweisenden Website, nie den Query-String – die Namen deiner Notizen, Ordner und Tags werden also nie übertragen. LiteAnalytics ist datenschutzfreundlich gebaut: Es verwendet keine Cookies, verfolgt keine einzelnen Nutzer über Sitzungen hinweg und erhebt keine personenbezogenen Daten.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Cookies">
        <p>
          HermesMarkdown setzt genau ein eigenes Cookie, und nur dann, wenn du über die Sprachauswahl eine Sprache wählst: <code>locale</code>. Es enthält nur den Sprachcode (<code>en</code> oder <code>de</code>), damit die Website dir beim nächsten Besuch deine Sprache zeigt. Es ist ein First-Party-Cookie, enthält keine personenbezogenen Daten, dient nicht dem Tracking, der Werbung oder der Sitzungsverwaltung und läuft nach einem Jahr ab. Unser Analysedienst LiteAnalytics kommt ganz ohne Cookies aus.
        </p>
      </LegalSection>

      <LegalSection title="Deine Rechte">
        <p>
          Da wir weder deine personenbezogenen Daten noch deine Inhalte erheben oder speichern, gibt es keine Daten, die wir auf Anfrage „exportieren“ oder „löschen“ könnten. Du hast die volle Kontrolle über deine Daten, denn die Dateien liegen auf deinem eigenen Gerät.
        </p>
      </LegalSection>

      <LegalSection title="Änderungen dieser Erklärung">
        <p>
          Wir können diese Datenschutzerklärung von Zeit zu Zeit aktualisieren. Über Änderungen informieren wir, indem wir die neue Fassung auf dieser Seite veröffentlichen und das Datum „Zuletzt aktualisiert“ anpassen.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
