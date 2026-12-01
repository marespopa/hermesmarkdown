import type { Metadata } from "next";
import TermsContentDe from "@/app/terms/TermsContent.de";
import { termsMetadata } from "@/app/terms/terms-metadata";

export const metadata: Metadata = termsMetadata("de");

export default function GermanTermsPage() {
  return <TermsContentDe />;
}
