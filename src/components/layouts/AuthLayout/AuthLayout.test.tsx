import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "@workspace/ui-components";
import { describe, expect, it, vi } from "vitest";
import { AuthLayout } from "./AuthLayout";

vi.mock("next/navigation", () => ({
  usePathname: () => "/en/login",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

describe("AuthLayout", () => {
  it("renders title, subtitle, children, and footer", () => {
    render(
      <ThemeProvider>
        <AuthLayout title="Sign In" subtitle="Enter PIN" footer={<span>Footer Link</span>}>
          <div>Form Body</div>
        </AuthLayout>
      </ThemeProvider>,
    );

    expect(screen.getByRole("heading", { name: "Sign In" })).toBeInTheDocument();
    expect(screen.getByText("Enter PIN")).toBeInTheDocument();
    expect(screen.getByText("Form Body")).toBeInTheDocument();
    expect(screen.getByText("Footer Link")).toBeInTheDocument();
  });
});
