import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProblemStatement } from "./ProblemStatement";
import type { PlaygroundProblem } from "./types";

function problem(overrides: Partial<PlaygroundProblem> = {}): PlaygroundProblem {
  return {
    id: "p1",
    slug: "merge-intervals",
    number: 56,
    title: "Merge overlapping intervals",
    difficulty: "Medium",
    topics: ["Sorting", "Collections"],
    statement: "Merge every overlapping pair.",
    examples: [
      {
        input: "3\n1 3\n2 6\n8 10",
        output: "1 6\n8 10",
        explanation: "[1,3] and [2,6] overlap.",
      },
      { input: "nums = [1]", output: "1" },
    ],
    constraints: ["1 <= m <= 10^4"],
    hints: [],
    starterCode: {},
    testCases: [],
    source: "contest-bank",
    gradable: false,
    ...overrides,
  };
}

describe("ProblemStatement", () => {
  it("shows the numbered title with a difficulty badge and topics", () => {
    render(<ProblemStatement problem={problem()} />);

    expect(
      screen.getByRole("heading", { level: 1, name: /56\. Merge overlapping intervals/ }),
    ).toBeInTheDocument();
    const badge = screen.getByText("Medium");
    expect(badge).toHaveClass("lc-diff-badge", "lc-difficulty-medium");
    expect(screen.getByText("Sorting")).toBeInTheDocument();
    expect(screen.getByText("Collections")).toBeInTheDocument();
  });

  it("omits the number prefix when the problem has none", () => {
    render(<ProblemStatement problem={problem({ number: undefined })} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Merge overlapping intervals" }),
    ).toBeInTheDocument();
  });

  it("labels each example and its input, output and explanation", () => {
    render(<ProblemStatement problem={problem()} />);

    expect(screen.getByText("Example 1:")).toBeInTheDocument();
    expect(screen.getByText("Example 2:")).toBeInTheDocument();
    expect(screen.getAllByText("Input:")).toHaveLength(2);
    expect(screen.getAllByText("Output:")).toHaveLength(2);
    expect(screen.getAllByText("Explanation:")).toHaveLength(1);
  });

  it("starts a multi-line value on its own line under the label", () => {
    const { container } = render(<ProblemStatement problem={problem()} />);
    const lines = container.querySelectorAll(".lc-example-body > div");
    // Example 1 input spans several lines, so a newline follows the label.
    expect(lines[0].textContent).toBe("Input:\n3\n1 3\n2 6\n8 10");
    // Example 2 input is one line, so it stays beside the label.
    const singleLine = Array.from(lines).find((l) =>
      l.textContent?.startsWith("Input: nums"),
    );
    expect(singleLine?.textContent).toBe("Input: nums = [1]");
  });

  it("lists constraints as code chips in a bulleted list", () => {
    const { container } = render(<ProblemStatement problem={problem()} />);
    expect(screen.getByText("Constraints")).toBeInTheDocument();
    const items = container.querySelectorAll(".lc-constraint-list li code");
    expect(items).toHaveLength(1);
    expect(items[0].textContent).toBe("1 <= m <= 10^4");
  });
});
