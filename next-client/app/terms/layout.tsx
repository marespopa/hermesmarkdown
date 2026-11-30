import type { Metadata } from "next";
import { termsMetadata } from "./terms-metadata";

export const metadata: Metadata = termsMetadata("en");

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
