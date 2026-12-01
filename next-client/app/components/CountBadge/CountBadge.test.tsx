import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithIntl as render } from "@/app/i18n/intl.test-utils";
import CountBadge, { formatCount } from "./index";

describe("CountBadge", () => {
  it("formats counts with the language's thousands separators", () => {
    expect(formatCount(1204)).toBe("1,204");
    expect(formatCount(1204, "en")).toBe("1,204");
    expect(formatCount(1204, "de")).toBe("1.204");
  });

  it("renders the count in the app's language and passes attributes through", () => {
    const { unmount } = render(<CountBadge count={12500} variant="floating" role="status" />);
    expect(screen.getByRole("status")).toHaveTextContent("12,500");
    unmount();
    render(<CountBadge count={12500} role="status" />, { locale: "de" });
    expect(screen.getByRole("status")).toHaveTextContent("12.500");
  });

  it("shows a caller's label in place of the bare number", () => {
    render(<CountBadge count={2} label="2 words" role="status" />);
    expect(screen.getByRole("status")).toHaveTextContent("2 words");
  });
});
