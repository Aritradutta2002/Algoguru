import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SearchInput } from "./search-input";

function ControlledSearchInput({
  initialValue = "",
  shortcut,
  resultLabel,
  clearText,
}: {
  initialValue?: string;
  shortcut?: string | string[];
  resultLabel?: string;
  clearText?: string;
}) {
  const [value, setValue] = useState(initialValue);
  return (
    <SearchInput
      value={value}
      onValueChange={setValue}
      placeholder="Search topics..."
      aria-label="Search topics"
      shortcut={shortcut}
      resultLabel={resultLabel}
      clearText={clearText}
    />
  );
}

describe("SearchInput (shadcn InputGroup + Kbd)", () => {
  it("renders shadcn input-group slots with keyboard shortcut when empty", () => {
    const { container } = render(<ControlledSearchInput shortcut={["⌘", "K"]} />);

    expect(container.querySelector('[data-slot="input-group"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="input-group-control"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="kbd-group"]')).toBeInTheDocument();
    expect(screen.getByText("⌘")).toBeInTheDocument();
    expect(screen.getByText("K")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
  });

  it("focuses the input when clicking the leading search addon", () => {
    const { container } = render(<ControlledSearchInput />);
    const input = screen.getByRole("searchbox", { name: "Search topics" });
    const leadingAddon = container.querySelector('[data-align="inline-start"]');

    expect(input).not.toHaveFocus();
    fireEvent.click(leadingAddon as Element);
    expect(input).toHaveFocus();
  });

  it("shows the clear button when non-empty, clears value, and returns focus to input", () => {
    const onValueChange = vi.fn();
    render(
      <SearchInput
        value="graphs"
        onValueChange={onValueChange}
        placeholder="Search topics..."
        aria-label="Search topics"
        shortcut="/"
      />,
    );

    const input = screen.getByRole("searchbox", { name: "Search topics" });
    const clearButton = screen.getByRole("button", { name: "Clear search" });
    expect(screen.queryByText("/")).not.toBeInTheDocument();

    fireEvent.click(clearButton);
    expect(onValueChange).toHaveBeenCalledWith("");
    expect(input).toHaveFocus();
  });

  it("renders optional result label and clear text", () => {
    render(
      <ControlledSearchInput
        initialValue="java"
        resultLabel="4 topics"
        clearText="Clear"
      />,
    );

    expect(screen.getByText("4 topics")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear search" })).toHaveTextContent("Clear");
  });
});
