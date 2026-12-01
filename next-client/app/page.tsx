import type { Metadata } from "next";
import HomePage, { homeMetadata } from "./components/LandingPage/HomePage";

export const metadata: Metadata = homeMetadata("en");

export default function AppPage() {
  return <HomePage locale="en" />;
}
