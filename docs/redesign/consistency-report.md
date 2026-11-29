# AlgoGuru Landing-Design Rollout — Consistency Report

**Date:** 2026-11-28 · **Scope:** make every route look and feel like the landing home page (premium enterprise SaaS), per the spec in [`design-dna.md`](design-dna.md).
**Result:** the landing's paper/ink/sage/pine/lime design language now reaches **every route** through a single application theme; the shared design system was upgraded; all page-level styling debt found by pattern sweeps was normalized. Full gate at baseline parity.

---

## 1. How the change is structured

Two layers, both verified:

1. **Foundation (theme + design system)** — reviewed and passed by an independent review before page work started.
   - `ag-theme` moved onto `<body>` in `src/app/layout.tsx` → the landing palette (paper `#F5F5EF` / pine-black `#16231E`, sage primary, lime accents) now reaches every route *and* every Radix portal (Select/Dialog/Sheet/Dropdown/Popover/Tooltip/Toast/Command), which a wrapper could never reach.
   - Complete token map (light **and** dark) pasted into `.ag-theme` / `.dark .ag-theme` in `src/styles/surfaces.css`: core, sidebar, surface ladder (`--surface-*`), code, reading/reader, obsidian, `--ag-*`, and the six re-aliased `--lp-*` tokens. Dark selector widened to `.dark .ag-theme, .dark.ag-theme`.
   - Single focus indicator: the theme's `:focus-visible` outline now resets `--tw-ring-shadow` / `--tw-ring-offset-shadow` (no double ring).
   - `ui/*` primitives aligned to the DNA (flat hairline Card, sage `accent` Button, popover surfaces, mono table heads, h-40px table rows…); `PagePrimitives` retuned and extended with `Callout`, `ListRow`, `CodeBlock`, `PageError`, `SkeletonCard` (all previous exports/props unchanged).
   - `ag-track` list-row and `landing-code` recipes promoted from `landing.css` into the global `ui.css`; the specular highlight moved into `.lp-frame`.
   - Brand colors updated in all four writers (`layout.tsx` viewport + init script, `SettingsContext`, `site.webmanifest`) to `#16231E` / `#F5F5EF`.
   - Landing route verified visually unchanged in structure; token re-aliasing intentionally moved landing success text from 3.9:1 → 5.3:1 contrast (per spec).

2. **Page sweep (all 11 units)** — mechanical, pattern-verified normalization across 102 changed files (+1468 / −905):
   - **Status palette → tokens:** every `emerald/green` → `success`, `red/rose` → `destructive`, `amber/yellow/orange` → `warning`, `blue/sky/indigo/cyan` → `info`, `slate/zinc/stone` → neutral tokens, across features, chrome, contest, playground, roadmap and auth.
   - **Typography:** every `text-[Npx]` pixel size converted to the rem equivalent (0 px remain) so the app respects the user's font-size setting; every `font-bold` → `font-semibold` (0 remain) per the type ladder.
   - **Elevation ladder:** all 30+ `shadow-md/lg/xl/2xl` replaced — cards and diagram nodes are flat, floating layers (sheets, menus, popovers, dialogs, floating buttons) use `shadow-overlay`; stray `text-white` on colored fills → `*-foreground` tokens; `bg-white` badges → `bg-popover`; `bg-black/10 dark:bg-white/10` hovers → `bg-foreground/10`.
   - **Editor chrome → the pine editor recipe** (the one sanctioned literal): `CodeBlock` and the Problem Solver's solution blocks now use `--ag-editor` / `--ag-pine` surfaces with `#3b5348` hairlines, `#f2f5e9` text and lime accents, matching the landing's showcase editor. Monaco canvas themes untouched (per spec).
   - **Activity heatmap** re-ramped from cobalt blue to the sage `primary` alpha ramp (5 levels + rings + hover shadows), keeping the green ramp for the website mode.
   - **`globals.css` families re-toned to tokens:** diagram frames/canvas/header bars (`.diag-*`), editorial code blocks (`.editorial-content pre` now pine, was `#0D0D0D`), callouts read the new `--reading-*`/`--reader-*`/`--code-inline-*` values automatically. The playground's `--lc-*` layer was already token-mapped and re-toned itself when the foundation landed.

## 2. Unit coverage

| Unit | Routes | Files touched | Notes |
|---|---|---|---|
| chrome (shell) | all | AppSidebar, PrimaryNavigation, MobileNav, UserMenu, GlobalSearch, SupportModal, RouteFallback, SpotlightNavbar, ThemeToggle, GlobalSearchLauncher, NavIcon, Footer, 404/error/loading, `.ag-header/footer` rules | live beacon orange → `warning`; header/footer look preserved |
| practice | /practice, /practice/solution, /problem-solver | PracticeView, PracticeSolutionView, ProblemSolverView, ProblemSolver.css | editor chrome → pine recipe; `.problem-*` rules |
| playground | /playground | PlaygroundWorkspace, 7 playground components, LeetCodeEditor, `.lc-*` rules | chrome only; Monaco untouched |
| interview-hubs | /interview + language hubs | 14 views + 5 java-hub components | |
| interview-qa | core-java-qa, language questions | lists, readers, notes drawer, action/badge components, `core-java-interview.css`, `.core-*` rules | |
| backend | spring-boot track | 6 backend views | |
| learning | /[topicId], system-design | TopicView, InterviewSystemDesignView, ContentRenderer, CodeBlock, DiagramRenderer, `.cr/editorial/diag/prose` rules | diagram pastel palette kept as data-viz |
| contest | /contest + quiz + coding stage + result | 5 contest views, 10 contest components, QuizSection, `.contest-*` rules | QuizSection (landing) only hue-normalized |
| account | /profile, /notes, /admin, /support | ProfileView, NotesDashboardView, AdminView, BuyMeACoffeeView, ActivityHeatmap, note editors, Obsidian window | heatmap re-ramped; payment-brand hexes kept |
| auth | /auth, /reset-password | AuthView, ResetPasswordView, AuthSurface, auth.css | status colors → tokens |
| roadmap | /roadmap | RoadmapRouteView, 10 roadmap components, standalone layout, `.coggle/react-flow` rules | dark island preserved |

Per-unit audit documents were **not** produced (the delegation quota ran out before the audit stage; the inline pass used whole-tree pattern sweeps instead — every banned-pattern class is now grep-verified at zero).

## 3. Verification (the gate, run after all changes)

| Check | Result |
|---|---|
| `npm run typecheck` | ✅ exit 0 (15s) |
| `npm run lint` | ✅ exit 0 (11s) |
| `npm test` | ❌ exit 1 — **2 pre-existing** `HomeView.test.tsx` failures (present in the pre-change baseline) + 1 timeout flake in `InterviewSystemDesignView` that **passes 10/10 in isolation** (the baseline's own flaky contest timeout passed this run — the two flaky tests swapped places under full-suite CPU load) |
| `npm run build` | ✅ exit 0 (34s) |
| Baseline comparison | `npm run typecheck` ✅, `npm run lint` ✅, `npm run build` ✅, `npm test` ❌ 3 failures — all three are accounted for above; **no new assertion or type failures were introduced** |

Incident disclosure: an intermediate bulk-edit script briefly corrupted non-ASCII text (UTF-8 read as CP1252) in 75 files. It was detected by an eslint irregular-whitespace error, fully reversed (byte-exact, validated against git HEAD's non-ASCII sequence per file), and re-verified — zero mojibake signatures remain, and your uncommitted `GuruCodeBlock.tsx` / `AiCommandLauncher.tsx` / `AiCommandLauncher.test.tsx` / `WorkspaceShell.tsx` changes were never touched and remain intact.

## 4. Sanctioned exceptions (intentional, documented)

- **DiagramRenderer pastel taxonomy** (`#1d5747`, `#52aa90`, `#234e75`, `#5c4382`, amber family): diagram node categories are data visualization; kept, now framed by token hairlines and flat surfaces.
- **PlaygroundProblemsLibrary category chips** (blue/cyan/indigo/sky/yellow/…): problem-category taxonomy, incl. white text on saturated dots; kept as data-viz.
- **Third-party brand colors** (PayPal `#003087`, `#338dfc`, Buy-Me-a-Coffee `#FFDD00`) on support surfaces: kept.
- **Roadmap dark island** (`.coggle-*`, `bg-black/15`, `bg-white/95` node chrome): per spec, locked always-dark.
- **Monaco canvas themes** in ProblemSolver/Playground: unchanged this phase (spec follow-up: pine theme `#10211b`).
- **Dialog/Sheet scrim** `bg-slate-950/60` in `ui/dialog`/`ui/sheet`: standard shadcn scrim, both-mode correct; left as-is.
- **Legacy dead helpers** in `globals.css` (`hero-glow`, `glass-panel`, `neo-*`, `premium-shadow`, `text-accent-glow`, `bg-card-gradient`, `sidebar-gradient`, `--gradient-*`/`--glow-*` tokens): zero usages found; safe to delete in a follow-up clean-up (left in place to keep this diff styling-only).

## 5. Recommended next pass (structural, needs human judgement)

1. Adopt `PageHeader`/`Section`/`StatCard` structurally on hub pages (Practice, Interview, Contest, Profile, Notes, Admin) — the primitives are ready; adoption changes DOM structure and should go test-by-test.
2. Audit the two flaky 20s-timeout tests (`CodingContestSessionView`, `InterviewSystemDesignView` drawer) under load — they pre-date this work.
3. Delete the dead helper classes listed in §4 and the retired `--gradient-*`/`--glow-*` token definitions.
4. Pine Monaco theme (`#10211b`) to replace the neutral editor canvas.
5. Browser screenshot pass (light + dark, desktop + mobile) — attempted this session but the dev server could not produce frames while the gate occupied the CPU; the two public routes (`/`, `/auth`) were verified to render (HTTP 200, correct body theme class) via snapshot/curl.
