import { StrictMode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({
  searchParams: new URLSearchParams(),
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => nav.searchParams,
  useRouter: () => ({ replace: nav.replace, push: vi.fn() }),
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: null }),
}));

vi.mock("@/hooks/useMediaQuery", () => ({
  useMediaQuery: () => false,
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => {
      const q: any = {
        select: () => q,
        eq: () => q,
        upsert: () => q,
        then: (res: any) => Promise.resolve({ data: null, error: null }).then(res),
      };
      return q;
    },
  },
}));

vi.mock("@/components/editor/LeetCodeEditor", () => ({
  LeetCodeEditor: ({ value }: { value: string }) => (
    <textarea aria-label="Code editor" value={value} readOnly />
  ),
}));

import { PlaygroundProvider } from "./PlaygroundProvider";

describe("PlaygroundProvider", () => {
  beforeEach(() => {
    nav.searchParams = new URLSearchParams();
    nav.replace.mockReset();
    localStorage.clear();
  });

  it("opens on the problem browser when no problem is selected", () => {
    render(<PlaygroundProvider />);
    expect(screen.getAllByText("Problems").length).toBeGreaterThan(0);
    expect(screen.getByLabelText("Search problems")).toBeInTheDocument();
  });

  it("loads the problem named in the URL and shows its statement", async () => {
    nav.searchParams = new URLSearchParams("problem=two-sum-indices");
    render(<PlaygroundProvider />);

    await waitFor(() => {
      expect(
        screen.getAllByText("Return the indices of the pair that sums to the target").length,
      ).toBeGreaterThan(0);
    });

    expect(screen.getByText("Examples")).toBeInTheDocument();
    expect(screen.getByText("Constraints")).toBeInTheDocument();
  });

  it("shows the test case editor and run/submit controls for a loaded problem", async () => {
    nav.searchParams = new URLSearchParams("problem=two-sum-indices");
    render(<PlaygroundProvider />);

    await waitFor(() => {
      expect(screen.getByText("Testcases")).toBeInTheDocument();
    });

    expect(screen.getByRole("button", { name: /Run/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Submit/i })).toBeInTheDocument();
  });

  it("loads a deep-linked problem under React StrictMode", async () => {
    // StrictMode runs the load effect, cancels it, then runs it again. The
    // second run must not be skipped as "already loaded".
    nav.searchParams = new URLSearchParams("problem=two-sum-indices");
    render(
      <StrictMode>
        <PlaygroundProvider />
      </StrictMode>,
    );

    await waitFor(() => {
      expect(screen.getByText("Constraints")).toBeInTheDocument();
    });
    expect(screen.queryByText("Loading problem…")).not.toBeInTheDocument();
  });

  it("switches the console between Testcases and Test Result", async () => {
    nav.searchParams = new URLSearchParams("problem=two-sum-indices");
    render(<PlaygroundProvider />);

    const testcaseTab = await screen.findByRole("tab", { name: /Testcases/ });
    const resultTab = screen.getByRole("tab", { name: /Test Result/ });
    expect(testcaseTab).toHaveAttribute("aria-selected", "true");
    expect(resultTab).toHaveAttribute("aria-selected", "false");

    fireEvent.click(resultTab);
    expect(resultTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Run your code to see results.")).toBeInTheDocument();

    fireEvent.click(testcaseTab);
    expect(screen.getByLabelText("Input")).toBeInTheDocument();
  });

  it("keeps Submissions beside the statement, not in the console", async () => {
    nav.searchParams = new URLSearchParams("problem=two-sum-indices");
    render(<PlaygroundProvider />);

    const submissionsTab = await screen.findByRole("tab", { name: /Submissions/ });
    expect(screen.getByRole("tab", { name: /Description/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    fireEvent.click(submissionsTab);
    expect(submissionsTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(/No submissions yet/)).toBeInTheDocument();
    // The statement is replaced, not stacked underneath.
    expect(screen.queryByText("Constraints")).not.toBeInTheDocument();
  });

  it("moves between tabs with the arrow keys", async () => {
    nav.searchParams = new URLSearchParams("problem=two-sum-indices");
    render(<PlaygroundProvider />);

    const descriptionTab = await screen.findByRole("tab", { name: /Description/ });
    fireEvent.keyDown(descriptionTab, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: /Submissions/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("offers a console toggle that stays available next to Run and Submit", async () => {
    nav.searchParams = new URLSearchParams("problem=two-sum-indices");
    render(<PlaygroundProvider />);

    const toggle = await screen.findByRole("button", { name: /Console/ });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  it("reports an error for an unknown problem slug", async () => {
    nav.searchParams = new URLSearchParams("problem=definitely-not-real");
    render(<PlaygroundProvider />);

    await waitFor(() => {
      expect(screen.getByText(/Couldn't load/)).toBeInTheDocument();
    });
  });

  it("toggles the problem browser panel when the Problems button is clicked", async () => {
    nav.searchParams = new URLSearchParams("problem=two-sum-indices");
    render(<PlaygroundProvider />);

    await waitFor(() => {
      expect(screen.getByText("Testcases")).toBeInTheDocument();
    });

    const problemsButton = screen.getByRole("button", { name: /Problems/i });
    expect(screen.queryByLabelText("Search problems")).not.toBeInTheDocument();
    expect(problemsButton).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(problemsButton);
    expect(screen.getByLabelText("Search problems")).toBeInTheDocument();
    expect(problemsButton).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(problemsButton);
    expect(screen.queryByLabelText("Search problems")).not.toBeInTheDocument();
    expect(problemsButton).toHaveAttribute("aria-expanded", "false");
  });
});
