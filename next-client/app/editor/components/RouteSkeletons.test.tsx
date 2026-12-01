import { screen } from "@testing-library/react";
import { renderWithIntl as render } from "@/app/i18n/intl.test-utils";
import { describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom";
import { routeSkeleton } from "./RouteSkeletons";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/editor/replace" }));

describe("routeSkeleton", () => {
  it("returns the Replace in Files skeleton for /editor/replace", () => {
    render(<>{routeSkeleton("/editor/replace")}</>);
    expect(screen.getByText("Replace in Files")).toBeInTheDocument();
  });

  it("returns null for the editor itself", () => {
    expect(routeSkeleton("/editor")).toBeNull();
  });
});
