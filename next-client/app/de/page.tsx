import type { Metadata } from "next";
import HomePage, { homeMetadata } from "@/app/components/LandingPage/HomePage";

// The German home page: the same page as /, in German.
export const metadata: Metadata = homeMetadata("de");

export default function GermanHomePage() {
  return <HomePage locale="de" />;
}
