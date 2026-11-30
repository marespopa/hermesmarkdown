import type { Metadata } from "next";
import { privacyMetadata } from "./privacy-metadata";

export const metadata: Metadata = privacyMetadata("en");

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
