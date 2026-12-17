import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { FrontendQuestionAnswer } from "./FrontendQuestionAnswer";

vi.mock("@/components/CodeBlock", () => ({
  CodeBlock: ({ language, code }: { language: string; code: string }) => (
    <pre data-testid="code-block" data-language={language}>
      {code}
    </pre>
  ),
}));

describe("FrontendQuestionAnswer", () => {
  it("renders nothing for blank content", () => {
    const { container } = render(<FrontendQuestionAnswer content="   " />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders inline markdown alongside headings, tables and fenced code", () => {
    render(
      <FrontendQuestionAnswer
        content={[
          "**Closures** keep a live binding to `outer` variables.",
          "",
          "## Deep dive",
          "",
          "| Rule | Meaning |",
          "| --- | --- |",
          "| Lexical | Definition site |",
          "",
          "```ts",
          "const counter = () => { let n = 0; return () => ++n; };",
          "```",
        ].join("\n")}
      />,
    );

    expect(screen.getByText("Closures")).toBeInTheDocument();
    expect(screen.getByText("outer")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Deep dive" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Definition site" })).toBeInTheDocument();

    const block = screen.getByTestId("code-block");
    expect(block).toHaveAttribute("data-language", "ts");
    expect(block).toHaveTextContent("const counter");
  });
});
