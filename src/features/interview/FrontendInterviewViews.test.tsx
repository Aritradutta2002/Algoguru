import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  resetNextNavigationMocks,
  setMockParams,
  setMockPathname,
  setMockSearchParams,
} from "@/test/nextNavigationMock";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getFrontendQuestionsByTrack } from "@/lib/frontendQuestionIndex";
import InterviewHubView from "./InterviewHubView";
import FrontendInterviewHubView from "./FrontendInterviewHubView";
import FrontendQuestionsView from "./FrontendQuestionsView";
import FrontendQuestionDetailView from "./FrontendQuestionDetailView";

const mocks = vi.hoisted(() => ({
  setSidebarOpen: vi.fn(),
  toggleSidebar: vi.fn(),
  toast: vi.fn(),
}));

vi.mock("next/link", async () => {
  const { createNextLinkMock } = await import("@/test/nextNavigationMock");
  return createNextLinkMock();
});

vi.mock("next/navigation", async () => {
  const { createNextNavigationMock } = await import("@/test/nextNavigationMock");
  return createNextNavigationMock();
});

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: null, loading: false }),
}));

vi.mock("@/components/ui/sidebar", () => ({
  useSidebar: () => ({
    setOpen: mocks.setSidebarOpen,
    toggleSidebar: mocks.toggleSidebar,
  }),
}));

vi.mock("@/components/ui/use-toast", () => ({
  useToast: () => ({ toast: mocks.toast }),
}));

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: mocks.toast }),
  toast: mocks.toast,
}));

vi.mock("@/components/CodeBlock", () => ({
  CodeBlock: ({ language, code }: { language: string; code: string }) => (
    <pre data-testid="code-block" data-language={language}>
      {code}
    </pre>
  ),
}));

vi.mock("@/hooks/useFrontendBookmarks", () => ({
  useFrontendBookmarks: () => ({
    bookmarkedIds: [],
    isBookmarked: () => false,
    toggleBookmark: vi.fn().mockResolvedValue(true),
    loading: false,
    isToggling: () => false,
    count: 0,
  }),
}));

vi.mock("@/hooks/useFrontendUserState", () => ({
  useFrontendUserState: () => ({
    doneMap: {},
    notesMap: {},
    updatedAtMap: {},
    readingSectionMap: {},
    loading: false,
    upsertingId: null,
    toggleDone: vi.fn(),
    saveNote: vi.fn().mockResolvedValue(true),
    deleteNote: vi.fn().mockResolvedValue(true),
    saveReadingSection: vi.fn(),
    isUpserting: () => false,
  }),
}));

describe("Frontend interview views", () => {
  beforeEach(() => {
    resetNextNavigationMocks();
    setMockParams({});
    setMockPathname("/interview/frontend");
    setMockSearchParams("");
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    cleanup();
  });

  it("shows the Frontend Interview card alongside Java, C++, and Python on /interview", () => {
    render(<InterviewHubView />);

    const frontendLink = screen.getByRole("link", {
      name: /Frontend Interview/i,
    });
    expect(frontendLink).toHaveAttribute("href", "/interview/frontend");
    expect(screen.getByText("Track")).toBeInTheDocument();
  });

  it("renders all four frontend tracks on FrontendInterviewHubView", () => {
    render(<FrontendInterviewHubView />);

    expect(
      screen.getByRole("link", { name: /^JavaScript —/i }),
    ).toHaveAttribute("href", "/interview/frontend/javascript");
    expect(screen.getByRole("link", { name: /^Angular —/i })).toHaveAttribute(
      "href",
      "/interview/frontend/angular",
    );
    expect(screen.getByRole("link", { name: /^React —/i })).toHaveAttribute(
      "href",
      "/interview/frontend/react",
    );
    expect(
      screen.getByRole("link", { name: /^Frontend Interview Questions —/i }),
    ).toHaveAttribute("href", "/interview/frontend/frontend-questions");
  });

  it("renders track switcher pills and inline visual toggles on FrontendQuestionsView", () => {
    setMockPathname("/interview/frontend/react");
    render(
      <TooltipProvider>
        <FrontendQuestionsView language="frontend" trackId="react" />
      </TooltipProvider>,
    );

    const switcher = screen.getByRole("navigation", { name: /Track switcher/i });
    expect(switcher).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /All Tracks/i }),
    ).toHaveAttribute("href", "/interview/frontend/questions");

    const visualButtons = screen.getAllByRole("button", { name: /^Visual$/i });
    expect(visualButtons.length).toBeGreaterThan(0);
    fireEvent.click(visualButtons[0]);
    expect(
      screen.getByRole("region", { name: /Visualization:/i }),
    ).toBeInTheDocument();
  });

  it("renders breadcrumb, diagram, and follow-ups on FrontendQuestionDetailView", () => {
    const firstReact = getFrontendQuestionsByTrack("react")[0];
    setMockPathname(`/interview/frontend/react/${firstReact.slug}`);

    render(
      <TooltipProvider>
        <FrontendQuestionDetailView
          trackId="react"
          questionSlug={firstReact.slug}
        />
      </TooltipProvider>,
    );

    const breadcrumb = screen.getByRole("navigation", { name: /Breadcrumb/i });
    expect(breadcrumb).toHaveTextContent("Frontend");
    expect(breadcrumb).toHaveTextContent("React");
    expect(
      screen.getByRole("heading", { name: /Follow-up Questions/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /Visualization:/i }),
    ).toBeInTheDocument();
  });
});
