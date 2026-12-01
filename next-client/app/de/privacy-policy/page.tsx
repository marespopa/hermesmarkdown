import type { Metadata } from "next";
import PrivacyContentDe from "@/app/privacy-policy/PrivacyContent.de";
import { privacyMetadata } from "@/app/privacy-policy/privacy-metadata";

export const metadata: Metadata = privacyMetadata("de");

export default function GermanPrivacyPage() {
  return <PrivacyContentDe />;
}
