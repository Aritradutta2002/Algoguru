import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FrontendInteractiveVisualizer } from "./FrontendInteractiveVisualizer";

describe("FrontendInteractiveVisualizer", () => {
  it("renders nothing for questions without a custom interactive visualizer", () => {
    const { container } = render(
      <FrontendInteractiveVisualizer questionId="non-existent-id" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("steps through the JavaScript event loop microtask vs macrotask order", () => {
    render(<FrontendInteractiveVisualizer questionId="js-event-loop-microtasks" />);

    expect(screen.getByText(/Step 1 of 8/i)).toBeInTheDocument();
    const nextButton = screen.getByRole("button", { name: /Next step/i });

    for (let i = 0; i < 6; i++) {
      fireEvent.click(nextButton);
    }

    expect(screen.getByText(/Drain ALL Microtasks first/i)).toBeInTheDocument();
    expect(screen.getByText("3: microtask 1")).toBeInTheDocument();
    expect(screen.getByText("4: microtask 2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Reset event loop trace/i }));
    expect(screen.getByText(/Step 1 of 8/i)).toBeInTheDocument();
  });

  it("switches React render vs commit lifecycle phases", () => {
    render(<FrontendInteractiveVisualizer questionId="react-render-vs-commit" />);

    fireEvent.click(screen.getByRole("button", { name: /3\. Commit: Layout/i }));
    expect(
      screen.getByText(/useLayoutEffect cleanup & setup/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /5\. Passive Effects/i }));
    expect(
      screen.getByText(/Runs useEffect cleanups from previous renders/i),
    ).toBeInTheDocument();
  });

  it("switches Angular change detection and RxJS operator simulations", () => {
    const { rerender } = render(
      <FrontendInteractiveVisualizer questionId="ng-change-detection-strategies" />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Zoneless \+ Signals/i }));
    expect(screen.getByText(/Fine-grained local check/i)).toBeInTheDocument();

    rerender(
      <FrontendInteractiveVisualizer questionId="ng-observables-vs-promises-operators" />,
    );
    fireEvent.click(screen.getByRole("button", { name: "exhaustMap" }));
    expect(screen.getByText(/Ignore while busy/i)).toBeInTheDocument();
  });

  it("inspects browser render pipeline costs for CSS properties", () => {
    render(<FrontendInteractiveVisualizer questionId="fe-render-pipeline" />);

    fireEvent.click(
      screen.getByRole("button", { name: /width \/ height \/ top \/ left/i }),
    );
    expect(screen.getByText("Layout (Reflow)")).toBeInTheDocument();
    expect(
      screen.getByText(/Highest cost — recomputes geometry/i),
    ).toBeInTheDocument();
  });
});
