import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import {
  resetNextNavigationMocks,
  setMockParams,
  setMockPathname,
} from "@/test/nextNavigationMock";
import { cppInterviewTopics } from "@/data/cppInterviewData";
import { pythonInterviewTopics } from "@/data/pythonInterviewData";
import {
  FRONTEND_TRACK_TOPICS,
  frontendInterviewTopics,
} from "@/data/frontendInterviewData";
import {
  CPP_STUDY_PLAN_WEEKS,
  FRONTEND_STUDY_PLAN_WEEKS,
  PYTHON_STUDY_PLAN_WEEKS,
} from "@/components/interview/hub/trackHubConfigs";
import CppInterviewHubView from "./CppInterviewHubView";
import PythonInterviewHubView from "./PythonInterviewHubView";
import FrontendInterviewHubView from "./FrontendInterviewHubView";

vi.mock("next/link", async () => {
  const { createNextLinkMock } = await import("@/test/nextNavigationMock");
  return createNextLinkMock();
});

vi.mock("next/navigation", async () => {
  const { createNextNavigationMock } = await import("@/test/nextNavigationMock");
  return createNextNavigationMock();
});

beforeAll(() => {
  class IO {
    constructor(private cb: IntersectionObserverCallback) {}
    observe(target: Element) {
      this.cb(
        [
          {
            isIntersecting: true,
            target,
            boundingClientRect: { top: 0 },
          } as unknown as IntersectionObserverEntry,
        ],
        this as unknown as IntersectionObserver,
      );
    }
    unobserve() {}
    disconnect() {}
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
    root = null;
    rootMargin = "";
    thresholds: number[] = [];
  }
  vi.stubGlobal("IntersectionObserver", IO);

  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
});

const toggleDone = vi.fn();
let doneMap: Record<string, boolean> = {};
let updatedAtMap: Record<string, string> = {};
let loading = false;

function mockUserStateHook() {
  return {
    doneMap,
    updatedAtMap,
    loading,
    toggleDone,
    notesMap: {},
    readingSectionMap: {},
    upsertingId: null,
    saveNote: vi.fn(),
    deleteNote: vi.fn(),
    saveReadingSection: vi.fn(),
    isUpserting: () => false,
  };
}

function mockBookmarksHook() {
  return {
    bookmarkedIds: [],
    isBookmarked: () => false,
    toggleBookmark: vi.fn().mockResolvedValue(true),
    loading: false,
    isToggling: () => false,
    count: 0,
  };
}

vi.mock("@/hooks/useCppUserState", () => ({
  useCppUserState: () => mockUserStateHook(),
}));
vi.mock("@/hooks/useCppBookmarks", () => ({
  useCppBookmarks: () => mockBookmarksHook(),
}));

vi.mock("@/hooks/usePythonUserState", () => ({
  usePythonUserState: () => mockUserStateHook(),
}));
vi.mock("@/hooks/usePythonBookmarks", () => ({
  usePythonBookmarks: () => mockBookmarksHook(),
}));

vi.mock("@/hooks/useFrontendUserState", () => ({
  useFrontendUserState: () => mockUserStateHook(),
}));
vi.mock("@/hooks/useFrontendBookmarks", () => ({
  useFrontendBookmarks: () => mockBookmarksHook(),
}));

beforeEach(() => {
  doneMap = {};
  updatedAtMap = {};
  loading = false;
  toggleDone.mockClear();
  resetNextNavigationMocks();
});

afterEach(() => {
  cleanup();
});

describe("Unified interview hub structure across C++, Python, and Frontend", () => {
  const cases = [
    {
      name: "C++",
      path: "/interview/cpp",
      heading: "C++ Interview Preparation",
      documentTitle: "C++ Interview Preparation | AlgoGuru",
      topics: cppInterviewTopics,
      render: () => <CppInterviewHubView />,
    },
    {
      name: "Python",
      path: "/interview/python",
      heading: "Python Interview Preparation",
      documentTitle: "Python Interview Preparation | AlgoGuru",
      topics: pythonInterviewTopics,
      render: () => <PythonInterviewHubView />,
    },
    {
      name: "Frontend",
      path: "/interview/frontend",
      heading: "Frontend Interview Preparation",
      documentTitle: "Frontend Interview Preparation | AlgoGuru",
      topics: frontendInterviewTopics,
      render: () => <FrontendInterviewHubView />,
    },
  ];

  it.each(cases)(
    "$name renders breadcrumb, single h1, sticky section nav, and two-column overview",
    ({ name, path, heading, documentTitle, topics, render: renderView }) => {
      setMockPathname(path);
      setMockParams({});
      render(renderView());

      const breadcrumb = screen.getByRole("navigation", { name: /breadcrumb/i });
      expect(
        within(breadcrumb).getByRole("link", { name: "Interview Prep" }),
      ).toHaveAttribute("href", "/interview");
      expect(within(breadcrumb).getByText(name)).toHaveAttribute(
        "aria-current",
        "page",
      );

      expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(heading);
      expect(document.title).toBe(documentTitle);

      const sectionNav = screen.getByRole("navigation", { name: /page sections/i });
      for (const label of ["Overview", "Topics", "Practice", "Study plan"]) {
        expect(within(sectionNav).getByRole("link", { name: label })).toBeInTheDocument();
      }
      for (const id of ["overview", "topics", "practice", "plan"]) {
        expect(document.getElementById(id)).not.toBeNull();
      }

      expect(
        screen.getByRole("complementary", { name: /preparation progress/i }),
      ).toBeInTheDocument();

      expect(document.querySelectorAll(".cjh-topic-row")).toHaveLength(
        topics.length,
      );
      expect(document.querySelectorAll(".cjh-plan-toggle")).toHaveLength(4);

      const hotList = document.querySelector(".cjh-hotlist") as HTMLElement;
      expect(within(hotList).getAllByRole("link")).toHaveLength(6);
    },
  );

  it("never flashes false 0% while user state is loading", () => {
    loading = true;
    render(<CppInterviewHubView />);

    expect(screen.queryByText("0%")).not.toBeInTheDocument();
    expect(screen.getByText("Loading your study progress…")).toBeInTheDocument();
    expect(
      within(screen.getByRole("banner")).getByRole("link", {
        name: /open question bank/i,
      }),
    ).toBeInTheDocument();
  });

  it("continues the most recently touched topic and supports resetting progress", () => {
    const targetTopic = pythonInterviewTopics[2];
    const firstQ = targetTopic.questions[0];
    doneMap = { [firstQ.id]: true };
    updatedAtMap = { [firstQ.id]: "2026-06-01T10:00:00.000Z" };

    render(<PythonInterviewHubView />);

    expect(screen.getByText("Current topic")).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", {
        name: new RegExp(`Continue ${targetTopic.title}`, "i"),
      }).length,
    ).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: /reset progress/i }));
    const dialog = screen.getByRole("alertdialog");
    expect(within(dialog).getByText(/cannot be undone/i)).toBeInTheDocument();

    fireEvent.click(
      within(dialog).getByRole("button", { name: /^reset progress$/i }),
    );
    expect(toggleDone).toHaveBeenCalledWith(firstQ.id);
  });

  it("filters Frontend topics by track pills and search query", () => {
    render(<FrontendInterviewHubView />);

    const group = screen.getByRole("group", { name: /filter topics by track/i });
    fireEvent.click(within(group).getByRole("button", { name: /react/i }));
    expect(document.querySelectorAll(".cjh-topic-row")).toHaveLength(
      FRONTEND_TRACK_TOPICS.react.length,
    );

    fireEvent.click(within(group).getByRole("button", { name: /all tracks/i }));
    expect(document.querySelectorAll(".cjh-topic-row")).toHaveLength(
      frontendInterviewTopics.length,
    );

    const searchInput = screen.getByRole("searchbox", { name: /search topics/i });
    fireEvent.change(searchInput, { target: { value: "Signals" } });
    const matched = Array.from(document.querySelectorAll(".cjh-topic-row"));
    expect(matched.length).toBeGreaterThan(0);
    expect(matched.length).toBeLessThan(frontendInterviewTopics.length);

    fireEvent.click(screen.getByRole("button", { name: /clear topic search/i }));
    expect(document.querySelectorAll(".cjh-topic-row")).toHaveLength(
      frontendInterviewTopics.length,
    );
  });
});

describe("Study plan topic coverage", () => {
  it.each([
    ["C++", cppInterviewTopics, CPP_STUDY_PLAN_WEEKS],
    ["Python", pythonInterviewTopics, PYTHON_STUDY_PLAN_WEEKS],
    ["Frontend", frontendInterviewTopics, FRONTEND_STUDY_PLAN_WEEKS],
  ])("%s study plan covers every topic exactly once", (_name, topics, weeks) => {
    expect(weeks).toHaveLength(4);
    const covered = weeks.flatMap((w) => w.topicIds);
    expect(new Set(covered).size).toBe(covered.length);
    expect(new Set(covered)).toEqual(new Set(topics.map((t) => t.id)));
  });
});
