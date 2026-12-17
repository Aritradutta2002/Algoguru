import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProblemBrowser } from "./ProblemBrowser";

describe("ProblemBrowser", () => {
  it("lists problems and filters by difficulty", () => {
    render(<ProblemBrowser onSelect={vi.fn()} />);
    expect(screen.getByText("Two Sum")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Hard" }));
    expect(screen.queryByText("Two Sum")).not.toBeInTheDocument();
  });

  it("filters by search query", () => {
    render(<ProblemBrowser onSelect={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Search problems"), {
      target: { value: "trapping rain" },
    });
    expect(screen.getByText(/Trapping Rain Water/i)).toBeInTheDocument();
    expect(screen.queryByText("Two Sum")).not.toBeInTheDocument();
  });

  it("calls onSelect with the slug when a row is clicked", () => {
    const onSelect = vi.fn();
    render(<ProblemBrowser onSelect={onSelect} />);
    fireEvent.click(screen.getByText("Two Sum"));
    expect(onSelect).toHaveBeenCalledWith("two-sum");
  });

  it("shows an empty state when nothing matches", () => {
    render(<ProblemBrowser onSelect={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Search problems"), {
      target: { value: "zzzzzzzz" },
    });
    expect(screen.getByText(/No problems match/)).toBeInTheDocument();
  });

  it("shows a progress count", () => {
    render(
      <ProblemBrowser
        onSelect={vi.fn()}
        statusByProblemId={{ "arr-hs-3": "solved" }}
      />,
    );
    expect(screen.getByText(/1 \/ \d+ solved/)).toBeInTheDocument();
  });
});
