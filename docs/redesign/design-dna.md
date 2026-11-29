# AlgoGuru Design DNA

The spec every page of the redesign follows. The landing route (`/`) is the visual reference; this document turns its look into rules an engineer applies without a designer. Colour source of truth: the `.ag-theme` block in `src/styles/surfaces.css`. Building blocks: `lp-*` (global, `src/styles/ui.css`) and `ag-*` (landing-only, `src/styles/landing.css`).
Scope: visual/design only. Behaviour, copy, data and accessibility attributes never change.
Status: token values were contrast-checked with a WCAG relative-luminance script (ratios quoted below are from that run); cascade behaviour is derived from reading the CSS and the compiled Tailwind output, not from a browser session. Items marked **[F]** belong to the foundation step and must land before page work starts.

## 1. Theme strategy

**Decision — Option A: add `ag-theme` to `<body>` in `src/app/layout.tsx` and complete the token map inside `.ag-theme` / `.dark .ag-theme` in `src/styles/surfaces.css`.** `:root` / `.dark` in `src/app/globals.css` stay untouched.

Why:
- One source of truth. The landing palette already lives in `.ag-theme`; re-pointing `:root` would create a second copy that drifts, or force the landing wrapper to be rewritten.
- Reach. Everything inherits from `<body>`: the workspace `<main>` (WorkspaceShell wraps children in `contentSurfaceClass` only, no theme class today), standalone routes (contest landing/stages, roadmaps, playground, solver), `app/(auth)`, `not-found.tsx`, `error.tsx`, `loading.tsx`, and every Radix portal (Select, Popover, DropdownMenu, Dialog, Sheet, Tooltip, Toast, Command mount on `document.body`, outside any wrapper; a wrapper-level theme can never reach them).
- Zero-cost cascade. `.ag-theme` is unlayered; `:root`/`.dark` sit in `@layer base`. Unlayered wins regardless of specificity, so no `!important`, and removing the class from `<body>` restores today's look.
- Dark works as-is: `THEME_INIT_SCRIPT` and `SettingsContext` toggle `.dark` on `<html>`, so `.dark .ag-theme` (html.dark > body.ag-theme) matches. Tailwind `darkMode: ["class"]` is unaffected.

How the cascade behaves (four rules):
1. Custom properties inherit. A token declared on `body.ag-theme` reaches every descendant that does not declare the same token itself.
2. A declaration on an element beats an inherited value. Local overrides keep working: `.lp-cta-panel`, `.ag-preview`, `.ag-footer` (`--ring`, mark colours), `.playground-shell` (`--lc-*`), `.coggle-roadmap-shell` (full locked token set).
3. Aliases resolve where they are declared. `--lp-*` in `ui.css` are declared on `:root` (html) and point at `--obsidian-*`/`--primary`, which on html are still cobalt. So `lp-kicker`, `lp-chip`, `lp-btn-secondary`, `lp-frame` on app pages would keep cool-grey lines and a cobalt eyebrow while the landing looks right (`.landing-page` re-aliases them locally). **[F]** Re-declare the six `--lp-*` aliases inside `.ag-theme` (§2.6).
4. A missing token fails silently. Anything outside the map inherits html's cobalt/white value (popover `0 0% 100%`, `--secondary 214 40% 92%`, white sidebar, reader links `217 91% 42%`). Ship the map complete in one change and grep `var(--` for names not in §2.

Cascade risks and the foundation answer to each:

| Risk | Effect once `body.ag-theme` lands | Action **[F]** |
|---|---|---|
| `.dark .ag-theme` needs `.dark` above body | If the class ever moves to body, dark values vanish (paper in dark mode) | Widen to `.dark .ag-theme, .dark.ag-theme` as insurance |
| Unlayered `.ag-theme :is(a, button, select, input):focus-visible` outline now app-wide | Beats the `focus-visible:outline-none` utility, so Button/Input/Select draw the outline **and** the Tailwind ring (double indicator) | Keep the outline as the single indicator (§10): add `--tw-ring-shadow: 0 0 #0000; --tw-ring-offset-shadow: 0 0 #0000;` to that rule; add `textarea` |
| Unlayered `.ag-theme ::selection` (lime `#dbed9b`) now app-wide | Overrides `.playground-shell ::selection` (same specificity, later in source order) | Accept: lime selection is the product selection colour |
| `.lp-cta-panel` local overrides | Unchanged on landing; anything portaled out of it resolves body tokens, not the panel's | Pass `container` to `SelectContent`, or style portal content explicitly as `.ag-preview-options` does |
| Sidebar tokens | `sidebar.tsx` only consumes `bg-sidebar*`; today they come from html (white / `222 25% 7%`) | Define `--sidebar-*` as aliases (§2.2); no component change |
| Monaco / xyflow / `.ag-preview` | Monaco canvas colours live in TS theme objects (`#1B1A18` dark, `#FFFFFF` light) and `.dark .contest-editor-surface .monaco-editor` forces `--surface-panel`; only the chrome re-tints. xyflow controls/minimap use `--card/--border/--muted` and follow. `.coggle-roadmap-shell` and `.ag-preview` (always-dark pine editor, own `--ring`) are locked islands | No Monaco re-tint this phase (follow-up: pine theme `#10211b`); never paint a Monaco wrapper `bg-primary`/`bg-muted`; `.ag-preview` is the showcase-editor reference (§6.15) |
| `themeColor` writers still cobalt | `viewport` export (`#070709` / `#FAFAF8`) and `THEME_INIT_SCRIPT` in `layout.tsx`, `SettingsContext.tsx:96`, `public/site.webmanifest` (`#070709`) | Change all four to `#16231E` (dark) / `#F5F5EF` (light) |
| Hard-coded cobalt literals (not tokens) | Will not change: `.diag-frame`, `.cr-callout-note/tip/warning`, `.editorial-content pre` (`#0D0D0D`), `.agl-skeleton`, `category.*` in `tailwind.config.ts`, `--gradient-brand/cta`, `--glow-primary`, `BRAND_INK`, mask-icon `#6366F1` | Add no new literals; legacy content classes are a separate clean-up task |

Rejected alternative — re-point `:root`/`.dark` in globals.css: edits ~330 lines of the global sheet, duplicates the palette in two places, cannot be rolled back with one class, and still leaves rule 3 unsolved.

## 2. Token table

Triplets are `H S% L%` without `hsl()`; Tailwind and the existing CSS wrap them. Alpha modifiers work on every token (`bg-primary/10` compiles to `hsl(var(--primary) / .1)`; verified in the built CSS). **[F]** pastes light values into `.ag-theme` and dark values into `.dark .ag-theme`.

### 2.1 Core

| Token | Light | Dark | Notes (light / dark) |
|---|---|---|---|
| `--background` | `58 24% 95%` | `157 23% 11%` | paper `#F5F5EF` / pine-black `#16231E` |
| `--foreground` | `157 31% 10%` | `60 31% 94%` | ink; 15.2:1 on paper |
| `--card` | `57 33% 98%` | `153 21% 15%` | panels, cards, chrome |
| `--card-foreground` | `157 31% 10%` | `60 31% 94%` | = foreground |
| `--popover` | `60 40% 99%` | `152 22% 18%` | brightest surface: menus, dialogs, tooltips |
| `--popover-foreground` | `157 31% 10%` | `60 31% 94%` | = foreground |
| `--primary` | `152 38% 25%` | `76 68% 69%` | sage `#285841` / lime `#C9E67A` |
| `--primary-foreground` | `60 40% 97%` | `157 32% 11%` | 7.8:1 on sage |
| `--secondary` | `77 33% 89%` | `147 24% 18%` | tint `#e8eddb` / `#22382c`; filled neutral |
| `--secondary-foreground` | `157 31% 10%` | `60 31% 94%` | |
| `--muted` | `64 20% 89%` | `153 16% 17%` | wells, table heads, skeletons |
| `--muted-foreground` | `151 13% 33%` | `81 13% 71%` | secondary text; 6.3:1 / 8.6:1 |
| `--accent` | `74 26% 82%` | `150 18% 22%` | hover/selected fill for menu items, ghost buttons, sidebar active. Not an attention colour: use `--warning` / `--info` |
| `--accent-foreground` | `157 31% 10%` | `60 31% 94%` | |
| `--destructive` | `4 62% 44%` | `0 78% 70%` | 5.5:1 / 5.8:1 as text on background |
| `--destructive-foreground` | `60 40% 98%` | `157 32% 11%` | |
| `--border` | `72 16% 82%` | `151 13% 25%` | the hairline (= `--obsidian-border`) |
| `--input` | `70 12% 66%` | `150 12% 32%` | form-control border, unchecked switch track |
| `--ring` | `145 44% 32%` | `76 68% 69%` | focus; 5.0:1 / 11.7:1 vs background |
| `--success` | `152 55% 29%` | `156 62% 52%` | 5.3:1 / 8.2:1 as text |
| `--success-foreground` | `60 40% 98%` | `157 32% 11%` | |
| `--warning` | `26 90% 35%` | `40 92% 62%` | 5.0:1 / 9.5:1 |
| `--warning-foreground` | `60 40% 98%` | `30 60% 12%` | |
| `--info` | `200 57% 30%` | `199 64% 68%` | 6.8:1 / 8.2:1; from landing code token `#215b77` |
| `--info-foreground` | `60 40% 98%` | `200 60% 12%` | CSS only (no Tailwind colour) |

### 2.2 Sidebar (aliases; consumed by `bg-sidebar*`, `text-sidebar-*`, `ring-sidebar-ring`)

`--sidebar-background: 57 33% 98%` / `153 21% 15%` (= card) · `--sidebar-accent: 77 33% 89%` / `147 24% 18%` (= secondary tint) · `--sidebar-foreground` and `--sidebar-accent-foreground` = `var(--foreground)` · `--sidebar-primary` = `var(--primary)` · `--sidebar-primary-foreground` = `var(--primary-foreground)` · `--sidebar-ring` = `var(--ring)` · `--sidebar-border` = `var(--border)`.

### 2.3 Surface ladder and code blocks (contest / IDE chrome: page < panel < chrome < raised)

| Token | Light | Dark | Use |
|---|---|---|---|
| `--surface-page` | `58 24% 95%` | `157 23% 11%` | = background |
| `--surface-panel` | `57 33% 98%` | `152 20% 13%` | editor / content panes |
| `--surface-chrome` | `57 33% 98%` | `153 21% 15%` | = card; bars, toolbars |
| `--surface-raised` | `68 24% 92%` | `152 19% 19%` | = elevated; hover, popovers inside chrome |
| `--surface-line` | `72 16% 82%` | `151 13% 25%` | = border |
| `--code-bg` | `62 22% 91%` | `154 22% 13%` | code block body |
| `--code-border` | `70 14% 78%` | `151 13% 25%` | code block border |
| `--code-header` | `60 20% 88%` | `152 20% 16%` | code block title bar |

### 2.4 Reading surfaces (`.cr-*`, `.problem-description`, theory cards)

| Token | Light | Dark |
|---|---|---|
| `--reading-surface` | `57 33% 98%` | `153 21% 15%` |
| `--reading-foreground` | `157 31% 10%` | `60 31% 94%` |
| `--reading-heading` | `157 35% 8%` | `70 30% 97%` |
| `--reading-body` | `155 14% 24%` | `145 14% 86%` |
| `--reading-highlight` | `152 38% 25%` | `76 68% 69%` |
| `--reading-muted` | `151 12% 36%` | `81 13% 71%` |
| `--reading-border` | `72 16% 82%` | `151 13% 25%` |
| `--code-inline-bg` | `77 33% 89%` | `152 18% 21%` |
| `--code-inline-text` | `152 38% 25%` (6.8:1 on the chip) | `76 60% 78%` |
| `--code-inline-border` | `72 16% 80%` | `151 13% 30%` |

### 2.5 Reader (long-form Q&A)

| Token | Light | Dark | Token | Light | Dark |
|---|---|---|---|---|---|
| `--reader-page` | `58 24% 95%` | `157 23% 11%` | `--reader-note` | `151 12% 36%` | `81 13% 71%` |
| `--reader-surface` | `57 33% 98%` | `153 21% 15%` | `--reader-accent` | `152 38% 25%` | `76 68% 69%` |
| `--reader-surface-alt` | `70 28% 93%` | `152 19% 19%` | `--reader-link` | `152 42% 28%` | `76 68% 72%` |
| `--reader-body` | `155 14% 22%` | `145 14% 87%` | `--reader-rule` | `72 14% 74%` | `151 13% 30%` |
| `--reader-heading` | `157 35% 8%` | `70 30% 97%` | `--reader-border` | `72 16% 82%` | `151 13% 25%` |
| `--reader-quote` | `64 22% 91%` | `152 19% 19%` | | | |

`--reader-font` and `--reader-code-font` inherit from `:root`; do not duplicate.

### 2.6 Obsidian, `ag-*` and `lp-*` aliases (declared once in `.ag-theme`; "both" = same value in dark)

| Token | Value (light / dark) | Token | Value (light / dark) |
|---|---|---|---|
| `--obsidian-void` | `var(--background)` | `--ag-paper` | `hsl(var(--background))` |
| `--obsidian-pane` | `var(--card)` | `--ag-ink` | `hsl(var(--foreground))` |
| `--obsidian-elevated` | `68 24% 92%` / `152 19% 19%` | `--ag-text-quiet` | `hsl(var(--muted-foreground))` |
| `--obsidian-border` | `var(--border)` | `--ag-line` | `hsl(var(--border))` |
| `--obsidian-specular` | `60 40% 99%` / `148 13% 25%` | `--ag-panel` | `hsl(var(--card))` |
| `--obsidian-accent` | `var(--primary)` | `--ag-tint` | `#e8eddb` / `#22382c` |
| `--obsidian-success` | `var(--success)` | `--ag-green` | `hsl(var(--primary))` |
| `--lp-bg` **[F]** | `var(--background)` | `--ag-pine` | `#152d25` (both) |
| `--lp-surface` **[F]** | `var(--card)` | `--ag-editor` | `#10211b` (both) |
| `--lp-raised` **[F]** | `var(--obsidian-elevated)` | `--ag-lime` | `#d6f477` (both) |
| `--lp-line` **[F]** | `var(--border)` | `--ag-mark-fill` | `#244538` / `#d6f477` |
| `--lp-accent` **[F]** | `var(--primary)` | `--ag-mark-cutout` | `#e8f6af` / `#1a3229` |
| `--lp-success` **[F]** | `var(--success)` (landing success text moves from 3.9:1 to 5.3:1; intended) | `--ag-max` | `80rem` |

Inherited unchanged from `:root`/`.dark` (do not copy): `--radius`, `--font-*`, `--shadow-*`, `--ease-*`, `--duration-*`, `--difficulty-*`, `--heap`, `--guru-*`.
Retired cobalt literals (never use): `--gradient-brand`, `--gradient-amber`, `--gradient-cta`, `--glow-primary`, `--glow-amber`, `--surface-glow`, `--gradient-sidebar`, `--hairline`.

## 3. Typography

Families: display **Space Grotesk** (`font-display`) for page titles and section headings; text **Inter** (`font-sans`, body default, tracking −0.006em); mono **JetBrains Mono** (`font-mono`) for code, counts, kbd, labels; reading **Source Sans 3** (`font-reading`) only inside `.editorial-content` and reader surfaces. No other face: the `Outfit`/`Roboto` literals in `.cr-title`, `.core-java-theory-*`, `.editorial-content` are legacy.

| Step | Classes (copy as-is) | Size / weight / tracking / leading | Use |
|---|---|---|---|
| h1 page title | `font-display text-3xl md:text-4xl font-[650] leading-[1.08] tracking-[-0.04em] text-foreground` | 30/36px · 650 · −0.04em · 1.08 | one per page, inside `PageHeader` |
| h2 section | `font-display text-xl md:text-2xl font-[650] leading-[1.2] tracking-[-0.03em] text-foreground` | 20/24px · 650 · −0.03em · 1.2 | sections, dialog groups |
| h3 card | `text-base font-semibold leading-snug tracking-[-0.01em] text-foreground`; feature cards `font-display text-[1.2rem] font-[650] tracking-[-0.02em]` | 16px · 600 | card and row titles |
| h4 | `text-sm font-semibold text-foreground` | 14px · 600 | sub-sections inside a card |
| body | `text-sm leading-6 text-foreground`; description `text-[0.9375rem] leading-7 text-muted-foreground` | 14/24 · 15/28 | UI copy; page description, statements |
| small | `text-[0.8125rem] leading-5`; helper `text-xs leading-4` | 13/20 · 12/16 | meta, hints |
| mono label | `font-mono text-[0.72rem] font-medium uppercase tracking-[0.08em] text-muted-foreground`; page eyebrow = `lp-kicker` (14px/500 sage) | 11.5px · 500 · +0.08em | "EXAMPLE 1", column heads, kbd |

- Sentence case everywhere; uppercase only for mono labels; no trailing period in titles; no `font-bold`/700 in UI (700 is for `<strong>` inside reading surfaces only).
- Rem-based sizes only (`text-sm`, `text-[0.8125rem]`), never `text-[13px]`: the user font-size setting scales `html` (`SettingsContext`) and pixel values ignore it.
- Reading widths: page description `max-w-2xl`; prose `max-w-3xl` and ≤ 68ch; feature-card copy `max-w-xl`. Titles `text-balance`, leads `text-pretty`.
- `tabular-nums` on every count, score, timer, runtime, line number and numeric table column. Numbers in tables are right-aligned, never centred.
- Icons: `size-4` in buttons and rows, `size-3.5` in `sm` buttons and dense rows, `size-3` inline in chips; always `aria-hidden="true"`. Clamping: titles `truncate`, descriptions `line-clamp-2`, never more than 3 lines.

## 4. Spacing & layout

- Scale: 4px base — `1, 1.5, 2, 2.5, 3, 4, 5, 6, 8`. Nothing between steps; `p-7`/`p-8` are landing-only.
- Container: `<PageContainer>` = `mx-auto w-full max-w-7xl px-5 sm:px-6` (1280px, 20/24px gutters). Never `lp-container` on app pages (it depends on `.landing-page`'s `container-type`). Reading pages: `PageContainer className="max-w-4xl"`.
- Page skeleton: `PageHeader` → sections in `space-y-10 md:space-y-14` → nothing else (footer and `pb-10` are shell-owned; do not add root padding).
- Page header: `py-10 md:py-14` with bottom hairline; `size="compact"` → `py-8 md:py-10`; `bare` when tabs/toolbar follow directly (the toolbar carries the hairline; first section `pt-6 md:pt-8`). Section heading block: `mb-6`, `items-end justify-between`; between stacked sections use a hairline `border-t border-obsidian-border` or spacing, never both.
- Grids: cards `grid gap-4 md:gap-5`; stats `grid gap-4 sm:grid-cols-2 xl:grid-cols-4`; forms `grid gap-4 sm:grid-cols-2`; inline groups `flex gap-2`; icon + label `gap-1.5` / `gap-2`; toolbar `gap-3`. Every grid child gets `min-w-0`.
- Padding: `p-5` default (`Surface`), `p-6` feature cards, `p-4` dense wells, `p-0` for list-only cards (rows carry `px-5 py-4`); 24px is the app-page maximum. Row heights: list rows `py-3.5`–`py-4`; table rows `h-11` (44); toolbar `h-14` (56); header `h-16` (64); underline tabs 44.
- 1px-gap grid for ≥ 3 peer tiles: `grid gap-px overflow-hidden rounded-[0.875rem] border border-obsidian-border bg-obsidian-border` with cells `bg-card transition-colors hover:bg-obsidian-elevated` (= `lp-grid` + `lp-cell`, global). Never for two cards.
- Hairlines separate; shadows do not: `border-t border-obsidian-border` between sections, `lp-list` (`> * + *` gets `border-top`) for stacked rows, `divide-y divide-border` for inline groups.
- Sticky toolbar: `<Toolbar sticky>` = `sticky top-0 z-20 border-b bg-obsidian-void/90 backdrop-blur` inside `<main>` (the header is outside `<main>`, so `top-0` is right). Pages never set `top-16`.
- Immersive routes (solver, playground, roadmap, contest stage) fill height: root `h-full min-h-0`, flex/grid splits with `gap-3 p-3` gutters; no page container or page padding.

## 5. Shape & elevation

Radii — `--radius` stays `0.75rem`; pick from this ladder, never invent a value:

| px | Class in this repo | Applies to |
|---|---|---|
| 6 | `rounded-[0.375rem]` (`.lp-chip`) | chips, kbd, inline tags |
| 8 | `rounded-[0.5rem]` (`.lp-well`, `.lp-icon`, landing buttons) | inner wells, icon tiles, landing buttons |
| 10 | `rounded-md` | Badge, TabsTrigger, Skeleton, menu items, close buttons |
| 12 | `rounded-lg` / `rounded-xl` | Button, Input, Select, TabsList, Tooltip, Card, Dialog, Popover, DropdownMenu |
| 14 | `rounded-[0.875rem]` | Surface, ProductFrame (`lp-frame`), `lp-grid`, feature cards |
| 16 | `rounded-2xl` | page-level panels only (CTA panel, bento, mobile dock) |
| full | `rounded-full` | dots, avatars, progress tracks, switch |

Nested radii step down: outer 14 → controls 12 → wells and tiles 8 → chips 6. `rounded-none` only for underline tabs.

Borders: always 1px `border-border` (= `border-obsidian-border`). No `border-2` except the active underline tab and focus. Coloured borders only for status (`border-destructive/50`, `border-success/30`).
Shadows: cards and rows are flat (`shadow-none`; `Card` otherwise carries `shadow-card`). Nothing static gets `shadow-md/lg/xl/2xl`, `glow-*`, `neo-*` or `premium-shadow`. Ladder: `shadow-soft` (switch thumb, active tab thumb) → `shadow-card` (code block inside a card) → `shadow-overlay` (everything floating: Dialog, Sheet, Select/Popover/DropdownMenu content, Tooltip, Toast, Command) → `.lp-frame` (large soft drop under a product window; light `0 1px 2px rgb(15 23 42/.05), 0 28px 64px -28px rgb(15 23 42/.2)`; dark `0 1px 2px rgb(0 0 0/.25), 0 32px 80px -24px rgb(0 0 0/.6)`). Use the classes, never re-type these.

ProductFrame / `lp-frame`: only to present a product window inside a page (mini workspace, editor, terminal, diagram, "what you will see" preview). It carries a 44px title bar (`lp-frame-bar`: three decorative dots `aria-hidden`, 12px muted title, optional mono 11px `badge`) and an inset specular. Not for forms, lists, stats or generic content. Content padding `p-5 sm:p-7`; code panes `p-0` with the `<pre>` padding itself. Note: `.lp-frame`'s unlayered `box-shadow` currently beats ProductFrame's `shadow-[inset…]` utility, so the specular is not rendered today — **[F]** moves it into `.lp-frame`.

Surface stacking, bottom → top: page `bg-background` → panel `bg-card` → recessed well `rounded-[0.5rem] border border-border bg-muted/45` → floating `bg-popover`. A `bg-card` element directly on `bg-popover` needs a border. No wells inside wells.

## 6. Component recipes (exact classes)

Global (every route): `lp-container/split/section/band/kicker/h2/lead/btn/link/frame/frame-bar/chip/well/grid/cell/icon/list/progress/tab`, `ag-button`, `ag-lockup`. Landing-only (`landing.css`, loaded by `HomeView` only): `ag-track`, `ag-workflow`, `ag-section-heading`, `lp-bento-*`, `lp-cta-panel`, `ag-preview`, `landing-code`, `hero-code-line`, `tok-*`, `lp-guru-callout`, `lp-capability-*`. Recreate those with §6.12 and §6.14. **[F]** promotes `ag-track` and `landing-code` into `ui.css`.
Unlayered-CSS warning: `lp-chip`, `lp-frame`, `lp-well`, `lp-btn`, `ag-button` are unlayered rules, so Tailwind utilities on the same element (colours, shadows) lose to them. Change their look only via their own modifiers (`lp-chip-success`) or build the utility-only variants below.

### 6.1 Page header
```tsx
<PageHeader eyebrow="Practice" title="DSA sheets" description="Curated questions grouped by topic."
  actions={<><Button variant="outline" size="sm">Import</Button><Button variant="accent">New sheet</Button></>} />
```
Eyebrow 1–3 words, sentence case, no period. Title ≤ 60 chars. Description ≤ 2 lines. Actions right-aligned, primary last. `size="compact"` on detail pages; `bare` when tabs follow.

### 6.2 Section heading
```tsx
<div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
  <div className="min-w-0">
    <h2 className="font-display text-xl md:text-2xl font-[650] leading-[1.2] tracking-[-0.03em]">Title</h2>
    <p className="mt-1.5 max-w-2xl text-[0.9375rem] leading-6 text-muted-foreground">One line of context.</p>
  </div>
  <div className="flex shrink-0 items-center gap-2">{actions}</div>
</div>
```
`<Section title description actions>` renders the same. At most one primary per section; "See all" = `<Button variant="bare" size="bare" className="lp-link text-[0.8125rem]">` + `ArrowUpRight size-3.5`.

### 6.3 Card, surface, stat card
```tsx
<Surface>…</Surface>                                                     // p-5 default
<Card className="rounded-[0.875rem] border-obsidian-border bg-obsidian-pane shadow-none">…</Card>
<CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0 border-b border-obsidian-border px-6 py-4">
  <p className="text-sm font-medium">Exam rules</p><Badge variant="outline" className="lp-chip">MCQ</Badge>
</CardHeader>
<CardContent className="p-0"><ul className="lp-list">…</ul></CardContent>       // rows: flex items-start gap-4 px-6 py-5
<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
  <StatCard label="Solved" value="128" hint="+12 this week" icon={<CheckCircle2 className="size-4" aria-hidden="true" />} />
</div>
```
Whole-card link: wrapper `group` + `transition-colors hover:bg-obsidian-elevated/50`; arrow `transition-transform duration-200 group-hover:translate-x-0.5`. Stat value is `text-[1.75rem] font-semibold tracking-tight tabular-nums`; delta up = `lp-chip lp-chip-success`, down = `text-destructive`; one dark "hero stat" per page at most (`lp-well px-4 py-3.5` + mono label + `text-2xl font-semibold tabular-nums`).

### 6.4 Buttons
| Role | Code | Notes |
|---|---|---|
| Primary (one per view) | `<Button variant="accent">` | sage fill, paper text |
| Secondary | `<Button variant="outline">` | hairline + card fill, hover elevated |
| Tertiary (toolbar, rows) | `<Button variant="ghost" size="sm">`; icon-only `size="icon-sm"` + `aria-label` | |
| Inline text action | `<Button variant="bare" size="bare" className="lp-link">` | 14/500, hover sage |
| Destructive | `<Button variant="destructive">` | confirmations only |
| Never on pages | `variant="default"` (ink), `variant="secondary"`, `lp-btn`, `ag-button` | landing looks |

Sizes: default `h-10` · `sm` `h-9` · `lg` `h-11` · `xs` `h-7` (table rows) · `icon` 40×40 · `icon-sm` 32×32. Icons 16px by default (`[&_svg]:size-4`); add `[&_svg]:size-3.5` on `sm`/`xs`. Trailing arrow: `<ArrowRight aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5" />`. Navigation uses `asChild` + `<Link>`. Loading: `<Loader2 className="animate-spin" aria-hidden="true" />` + "Saving…", keep `disabled`. Mobile: `max-sm:min-h-11` on primary/secondary. Always pass `variant` explicitly.

### 6.5 Chip, badge, kbd
```tsx
<span className="lp-chip">Arrays</span>                                             // 11px/500, hairline, 18px tall
<span className="lp-chip lp-chip-success"><Check size={12} strokeWidth={2.5} aria-hidden="true" />Passed</span>
<Badge variant="outline" className="rounded-[0.375rem] border-warning/30 bg-warning/10 px-2 py-0.5 text-[0.6875rem] leading-[1.125rem] text-warning">Medium</Badge>
<Badge variant="default" className="lp-chip">Pattern</Badge>                         // sage/10 fill: tags only
```
Chips are never interactive (filters use `Pill`), 1–3 words, no all-caps, icon 12px. kbd: `<kbd className="rounded-[0.375rem] border border-border bg-muted/60 px-1.5 py-0.5 font-mono text-[0.72rem] text-muted-foreground">⌘K</kbd>`. Status mapping: done/pass → `success`, attention → `warning`, fail → `destructive`, neutral → `info`; swap the three utilities in the third line. Difficulty keeps `.difficulty-easy|medium|hard|expert`.

### 6.6 Tabs and segmented control
Underline tabs (switch views inside a page):
```tsx
<Tabs value={v} onValueChange={setV}>
  <div className="flex items-center justify-between border-b border-obsidian-border px-2 sm:px-3">
    <TabsList aria-label="Views" className="h-auto items-center justify-start gap-1 rounded-none border-b-0 bg-transparent p-0">
      {items.map((t) => (
        <TabsTrigger key={t.id} value={t.id} className="lp-tab h-auto rounded-none px-3.5 py-0 text-[0.8125rem] focus-visible:-outline-offset-2 data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none [&_svg]:shrink-0">
          <t.Icon size={14} aria-hidden="true" />{t.label}
        </TabsTrigger>
      ))}
    </TabsList>
    {trailing}
  </div>
  <TabsContent value={v} className="mt-6 focus-visible:-outline-offset-2">…</TabsContent>
</Tabs>
```
Segmented control (filters, 2–5 options): `<SegmentedControl value={v} onChange={setV} options={[{ value, label, icon }]} size="sm" />` (bordered track `bg-obsidian-elevated`, active `bg-foreground/[0.08]`). Stock `TabsList` (muted pill) only inside forms and dialogs. Tabs are always Radix tabs — never rebuild `role="tab"` with buttons.

### 6.7 Toolbar / filters
```tsx
<Toolbar sticky>
  <div className="relative w-full sm:max-w-xs">
    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
    <Input type="search" placeholder="Search problems" aria-label="Search problems" className="h-9 pl-9" />
  </div>
  <div className="flex flex-wrap items-center gap-2"><Pill active>Easy</Pill><Pill>Medium</Pill></div>
  <p className="ml-auto text-[0.8125rem] text-muted-foreground"><span className="tabular-nums">128</span> shown</p>
</Toolbar>
```
Order: search → pills → count → actions. `Pill active` = `bg-foreground/[0.08] text-foreground`; inactive = hairline on card. Two rows maximum on mobile (`flex-col sm:flex-row` is built in).

### 6.8 Table
```tsx
<div className="overflow-hidden rounded-[0.875rem] border border-obsidian-border bg-card">
  <Table>
    <TableHeader><TableRow className="hover:bg-transparent">
      <TableHead className="h-10 px-4 font-mono text-[0.72rem] font-medium uppercase tracking-[0.06em] text-muted-foreground">Title</TableHead>
      <TableHead className="h-10 px-4 text-right font-mono text-[0.72rem] font-medium uppercase tracking-[0.06em] text-muted-foreground">Accuracy</TableHead>
    </TableRow></TableHeader>
    <TableBody><TableRow className="text-sm [&>td]:px-4 [&>td]:py-3">
      <TableCell className="font-medium text-foreground">Two Sum</TableCell>
      <TableCell className="text-right tabular-nums text-muted-foreground">92%</TableCell>
      <TableCell className="w-10"><Button variant="ghost" size="icon-sm" aria-label="Open Two Sum"><ArrowRight /></Button></TableCell>
    </TableRow></TableBody>
  </Table>
</div>
```
No zebra striping (rows are hairline-separated). Numeric columns right-aligned `tabular-nums`; status = chip; ≤ 6 columns; empty → `<TableCell colSpan={n} className="p-0"><EmptyState … /></TableCell>`. Clickable rows: `cursor-pointer` on `TableRow` plus a real link or button inside.

### 6.9 Inputs
```tsx
<Field label="Email" htmlFor="email" hint="We never share it." error={errors.email}>
  <Input id="email" type="email" aria-invalid={!!errors.email} />
</Field>
```
- `Input`, `Textarea`, `SelectTrigger` as-is (`h-10 rounded-lg border-border bg-card/70`; focus `border-primary` + `ring-ring/20`). Dense toolbars: `className="h-9"`. Prefix/suffix icons: `pl-9` / `pr-10` with an absolute `size-4` icon.
- Error: `aria-invalid` + `border-destructive/80 hover:border-destructive focus-visible:border-destructive focus-visible:ring-destructive/25`; message `<p className="text-xs text-destructive">` linked with `aria-describedby`.
- Labels: `Field` (`text-xs font-medium text-muted-foreground`) or auth style `<Label className="text-xs font-medium text-foreground/85">` — one per form.
- Checkbox: `<Checkbox id className="mt-0.5" />` inside `<Label htmlFor className="flex items-start gap-2.5 text-sm font-normal leading-6">`; 16px box, sage when checked. Switch: `<Switch id />` (44×24) always paired with `<Label className="text-sm font-normal">`, wrapped in `py-2` on mobile for a 44px target.
- Select: `SelectTrigger` + `SelectContent` + `SelectItem`, grouped with `SelectLabel`; 8+ options → `Command` inside a `Popover`.

### 6.10 Dialog, sheet, dropdown, popover, command palette
- Dialog: `<DialogContent className="sm:max-w-xl">` + `DialogHeader` (`DialogTitle`, `DialogDescription`) + body + `DialogFooter` (secondary left, primary right). Widths: default `max-w-lg`, forms `sm:max-w-xl`, previews `sm:max-w-3xl`.
- Destructive confirmations: `AlertDialog` with `<AlertDialogAction className={buttonVariants({ variant: "destructive" })}>` and `<AlertDialogCancel>`; never a plain Dialog for irreversible actions.
- Sheet: right (`sm:max-w-md`) for detail/filter panels; left `w-[88vw] max-w-sm` is the shell's navigation. `SheetHeader` + `SheetTitle` always present.
- DropdownMenu: `DropdownMenuContent align="end"`, `DropdownMenuLabel` (mono label), items `text-sm`, `DropdownMenuShortcut`, separators; destructive item `text-destructive` below a separator.
- Popover: pickers and short forms (`w-72 p-4`), anchored with `PopoverAnchor asChild`. Command palette: `CommandDialog` + `CommandInput` + `CommandList` + `CommandGroup heading` + `CommandItem` + `CommandShortcut`; keep the stock `data-[selected]:bg-muted` highlight, never `bg-accent`.

### 6.11 Toast, empty, loading, error
```tsx
import { toast } from "@/hooks/use-toast";
toast({ title: "Sheet saved", description: "Visible to your team." });
toast({ variant: "destructive", title: "Could not save", description: "Check your connection and retry.", action: <Button variant="outline" size="sm" onClick={retry}>Retry</Button> });

// Empty, loading, error
<EmptyState icon={<Inbox className="size-5" aria-hidden="true" />} title="No problems yet" description="Pick a topic to start practising." action={<Button variant="accent">Browse topics</Button>} />
<div role="status" aria-live="polite" className="space-y-3"><Skeleton className="h-40 rounded-[0.875rem] bg-muted" /><Skeleton className="h-3 w-2/3 rounded-full bg-muted" /></div>
<Alert variant="destructive"><AlertCircle aria-hidden="true" /><AlertTitle>Couldn't load the sheet</AlertTitle>
  <AlertDescription className="mt-1 flex items-center gap-3">Something went wrong on our side.<Button variant="outline" size="sm" onClick={refetch}>Try again</Button></AlertDescription></Alert>
```
One toast system per page (`@/hooks/use-toast`; Sonner is also mounted, do not mix); title ≤ 40 chars, description ≤ 80; `destructive` only for failures. Skeletons mirror the final layout (card blocks, text lines), `bg-muted`, no shimmer outside shell/route fallbacks (`skeleton-shimmer`). Route level: `loading.tsx` → `<PageSkeleton />`; `error.tsx` keeps `role="alert"` and its reset button.

### 6.12 Code block
```tsx
<div className="code-block-wrapper rounded-[0.875rem]">
  <div className="code-block-header px-4 py-2.5">
    <span className="font-mono text-xs text-foreground">Solution.java</span>
    <span className="ml-auto font-mono text-[0.72rem] text-muted-foreground">Java 17</span>
    <Button variant="ghost" size="icon-sm" aria-label="Copy code"><Copy className="size-3.5" aria-hidden="true" /></Button>
  </div>
  <pre tabIndex={0} aria-label="Java solution" className="landing-code">…</pre>
  {/* until [F] promotes landing-code: className="overflow-x-auto p-4 font-mono text-[0.8125rem] leading-7 text-foreground" */}
</div>
```
Inline code: `<code className="cr-code">O(n)</code>` in reading surfaces, elsewhere `rounded-[0.375rem] border border-border bg-muted/60 px-1.5 py-0.5 font-mono text-[0.8125em]`. Line numbers via `hero-code-line` (counter, `tabular-nums`). Every block has a language label; copy button when > 3 lines.

### 6.13 Callouts
Inline/form → `<Alert>` (§6.11). Content callouts (note, tip, warning) are token-driven — replaces the literal `.cr-callout-*`:
```tsx
<aside className="my-5 flex items-start gap-3 rounded-[0.875rem] border border-info/25 bg-info/[0.07] p-4 text-sm leading-6">
  <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
  <div><p className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.08em] text-info">Note</p><p className="mt-1 text-foreground/90">Body…</p></div>
</aside>
```
Variants: swap `info` → `success` / `warning`. A 3px `border-l-[hsl(var(--lp-accent))]` bar only on annotations inside a ProductFrame.

### 6.14 List rows (ag-track style)
```tsx
<ul className="lp-list border-t border-obsidian-border">
  <li>
    <Link href="/arrays" className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-1.5 py-4 transition-colors hover:bg-card md:grid-cols-[auto_minmax(0,1fr)_minmax(11rem,0.35fr)_auto] md:gap-x-6 md:px-3">
      <span className="grid size-10 place-items-center rounded-[0.45rem] bg-[var(--ag-tint)] text-primary"><Layers size={17} aria-hidden="true" /></span>
      <div className="min-w-0">
        <h3 className="font-display text-[1.05rem] font-[650] text-foreground">Data Structures</h3>
        <p className="mt-1 max-w-[68ch] text-[0.875rem] leading-[1.55] text-muted-foreground">Essential coding problems organized by pattern.</p>
      </div>
      <span className="col-start-2 row-start-2 text-[0.77rem] text-muted-foreground md:col-start-3 md:row-start-1"><span className="block font-[650] text-primary">Playlist</span>Sliding window · Graphs</span>
      <ArrowRight size={18} className="col-start-3 row-start-1 text-primary transition-transform duration-150 group-hover:translate-x-0.5 md:col-start-4" aria-hidden="true" />
    </Link>
  </li>
</ul>
```
Non-link rows: `<div>` instead of `<Link>`, no hover. Row actions (icon buttons) replace the arrow in the last column.

### 6.15 IDE / contest chrome (solver, playground, contest stage)
- Root fills height (§4). Three levels through the surface ladder: page `bg-surface-page` → chrome bars `border-b border-surface-line bg-surface-chrome` → panes `bg-surface-panel` separated by real gutters (`gap-3 p-3`), not nested borders.
- Editor pane is a window: `overflow-hidden rounded-[0.875rem] border border-obsidian-border bg-obsidian-pane` with a `lp-frame-bar`-style bar (44px: file tabs, language `font-mono text-xs`, run button). The Monaco canvas keeps its own theme this phase (`#1B1A18` dark / `#FFFFFF` light): frame it, never paint the wrapper `bg-primary`/`bg-muted`.
- Showcase editor (landing `.ag-preview`): `rounded-[0.7rem] border border-[#415a4e] bg-[#10211b] text-[#f2f5e9] [color-scheme:dark]` with lime `#d6f477` accents — previews only, never the real editor. These hex values are the one sanctioned literal-colour recipe in app pages (the always-dark pine editor has no token).
- Timer and readouts: `font-mono text-sm tabular-nums`; contest timer `text-lg font-semibold tabular-nums`, `text-warning` under five minutes.
- Run/result panel: `lc-result-status` + `lc-status-pass|fail|warn`, test rows in `lp-list` with right-aligned `tabular-nums` runtime, I/O in `lc-io-card` with `lc-io-label`. `lc-*` classes only resolve inside `.playground-shell`.
- xyflow roadmaps: keep the token-driven overrides in `globals.css`; node and edge colours come from node data; minimap/controls inherit `--card`/`--border`.

## 7. Motion

Tokens (`src/lib/motion.ts`, `--ease-*`, `--duration-*`): `EASE_OUT [0.22, 1, 0.36, 1]` is the default; `EASE_IN_OUT` for sheets and drawers; `EASE_SPRING` only for direct manipulation (drag, reorder, resize). `DURATION.fast 0.12s` (hover, press, focus), `base 0.22s` (tabs, menus, toasts), `slow 0.42s` (page and section entrance). Stagger: `STAGGER.line 0.045`, `card 0.055`, `row 0.06`.
Rules: animate `transform` and `opacity` only. Entrances = fade + 8–16px rise (`page-enter`, `animate-fade-up`); pane switches cross-fade 0.2s (`AnimatePresence mode="wait" initial={false}`). Feedback never exceeds 150ms. No loops except loading indicators (`animate-spin`, shimmer, `pulse-ring`). No `TILT_SPRING` or parallax outside the landing hero.
Reduced motion: `MotionConfig reducedMotion="user"` is global (`providers.tsx`); also gate with `useReducedMotion()` to drop delays (`duration: reduceMotion ? 0 : …`). Every stylesheet already disables animation/transition/scroll-behaviour under `prefers-reduced-motion`; spinners become a static icon plus "Loading…".

## 8. Dark-mode rules

- Dark is pine-black surfaces with a lime accent, not inverted light. New `dark:` utilities are a smell: the token map already carries both modes. Allowed only for alpha tweaks (`dark:bg-foreground/[0.06]`) and images. If a value is missing, request a token. Check both modes at 1280 and 390 for every screen.
- `html.dark` is the only switch. Pages never read `theme` to choose colours (Monaco and Sonner may).
- Elevation in dark comes from lighter surfaces (page 11% → panel 13% → chrome 15% → raised 19%); `shadow-overlay` is still required on floating layers. Always-dark islands (Monaco canvas this phase, `.ag-preview`, `.coggle-roadmap-shell`, the footer on `--ag-pine`) stay dark in both modes; they carry `color-scheme: dark` and their own `--ring`, so never place `bg-popover`/`text-foreground` elements inside them.
- Lime `#d6f477` on paper is 1.3:1: never lime text or fills on light surfaces. Light accent = sage; lime belongs on pine/ink only (the landing hero, the footer, the CTA panel).
- No pure white or black: no `bg-white`, `text-black`, `#fff` literals; use `bg-popover` (light) and `text-foreground`.
- Status colours in dark are the lighter ramp with pine ink on top (`*-foreground`).

## 9. Do / Don't

| Do | Don't |
|---|---|
| Use the primitives (`PageContainer`, `PageHeader`, `Section`, `Surface`, `StatCard`, `EmptyState`, `SegmentedControl`, `Toolbar`, `Pill`, `Field`, shadcn `ui/*`) and the §6 recipes | Rebuild buttons, inputs, tabs, menus or dialogs from raw elements |
| Colour only through tokens (`bg-background/card/popover/muted`, `text-foreground/muted-foreground/primary`, `border-border`) | Literal colours (`#…`, `rgb()`, `bg-white`, `text-slate-500`), cobalt helpers (`text-accent-glow`, `gradient-*`, `glow-*`, `neo-*`, `premium-shadow`, `hero-glow`, `glass-panel`) |
| Hairlines and flat surfaces; shadows only on floating layers | Card shadows, gradients, glows, blurred colour blobs, glass |
| One `accent` button per view; `outline` for the rest | Several filled buttons side by side; ink `variant="default"` on pages |
| `font-display` for h1/h2 only; Inter elsewhere; JetBrains Mono for code and numbers | Third fonts, `font-bold`, all-caps titles |
| `tabular-nums`; right-aligned numeric columns | Proportional digits in timers, scores, tables |
| Real semantics through Radix; `aria-label` on icon buttons | Removing `aria-*`, `aria-hidden` on meaningful icons, placeholder-as-label |
| Rem-based text sizes | `text-[13px]`-style pixel sizes |
| Skeletons shaped like the content | Spinner-only loading over 300ms, layout shift on load |
| Landing-only classes on `/` only | `lp-container`, `ag-track`, `landing-code`, `lp-bento-*`, `lp-cta-panel` on app pages |

## 10. Accessibility minimums

- Contrast (WCAG 2.1 AA): text ≥ 4.5:1 on its surface; large text (≥ 24px, or 18.66px bold) and UI boundaries ≥ 3:1. The map meets this for text: ink 15.2:1, muted 6.3:1 light / 8.6:1 dark, sage 7.8:1 on its fill, all four status colours ≥ 5:1 on background. Check any new text-on-tint pair with a contrast tool before shipping.
- Focus: one visible indicator, `outline: 2px solid hsl(var(--ring)); outline-offset: 3px` (theme rule, §1); ring contrast 5.0:1 light / 11.7:1 dark. Never `outline-none` without a replacement; menu and option rows use the stock `bg-muted` highlight. Focus order follows DOM; dialogs and sheets trap and return focus (Radix).
- Targets: ≥ 44×44 CSS px on touch (`max-sm:min-h-11` on buttons, pills, inputs; icon buttons 40px desktop and `max-sm:h-11 max-sm:w-11` on mobile). Dense `xs` rows are desktop-only.
- Semantics: one `h1` per page, headings in order; `<label htmlFor>` for every input; `aria-invalid` + `aria-describedby` on errors; `role="status" aria-live="polite"` for async feedback; decorative icons `aria-hidden="true"`; skip link is shell-owned.
- Motion: honour `prefers-reduced-motion` (§7). Zoom: layouts survive 200% (no fixed heights on text containers, `min-w-0` on grid children). Never encode meaning by colour alone: pair status colours with an icon or a text label.

## 11. Rules for page engineers

Checklist — every item must hold before a page counts as redesigned:
1. Page renders from `PageContainer` (or an immersive root), starts with `PageHeader` (or §6.15 chrome), adds no root bottom padding.
2. Zero literal colours in the diff: `grep -nE "#[0-9a-fA-F]{3,8}\b|rgb\(|bg-(white|black|slate|gray|zinc|blue|red|green|amber)-[0-9]" <files>` returns nothing outside `aria-hidden` SVGs.
3. Zero new `dark:` utilities except alpha tweaks; both modes checked at 1280 and 390.
4. Every colour is a §2 token, every radius a §5 step, every text size a §3 row.
5. Exactly one `variant="accent"` per view; `variant` always explicit; `aria-label` on every icon-only button.
6. Changing numbers carry `tabular-nums`; numeric table columns are right-aligned.
7. Text sizes are rem-based; no `text-[Npx]`.
8. Keyboard-only pass shows a visible focus ring on every interactive element; no `outline-none` added.
9. All four async states exist: skeleton (loading), `EmptyState` (none), `Alert` + retry (error), `toast` (result).
10. No new CSS file or class family. If a style cannot be expressed with tokens + utilities + §6, stop and request a primitive.
11. The diff changes `className`/`style` only — no behaviour, copy, data or `aria-*`; no edits to `GuruCodeBlock.tsx`, `AiCommandLauncher*.tsx`, or `WorkspaceShell.tsx`.
12. shadcn primitives are used as-is: no per-instance radius, height or shadow overrides beyond §6.4 and §6.9.
13. Landing-only classes (`lp-container`, `ag-track`, `landing-code`, `lp-bento-*`, `lp-cta-panel`) do not appear on app pages.
14. `npm run typecheck` and `npm run lint` pass; page tests pass. Pre-existing failures (`HomeView.test.tsx` ×2, the `CodingContestSessionView.test.tsx` buffer test) are reported, not fixed.
15. Before/after screenshots (light + dark, desktop + mobile) attached; landing `/` compared side by side for header, card, chip and button.

Shared primitives and tokens the foundation step adds **[F]** — assume them, do not re-implement:
- Tokens and theme: `ag-theme` on `<body>`; complete `.ag-theme` / `.dark .ag-theme` map (§2) in `surfaces.css`; `--lp-*` re-aliased; `.dark.ag-theme` selector insurance; single focus-indicator rule; `themeColor` updated in `layout.tsx` (export + init script), `SettingsContext.tsx`, `site.webmanifest`.
- Primitives (`src/components/layout/PagePrimitives.tsx`): keep `PageContainer`, `PageHeader`, `Section`, `Surface`, `StatCard`, `EmptyState`, `SegmentedControl`, `Toolbar`, `Pill`, `Field`; add `Callout` (info/success/warning/destructive), `ListRow` (§6.14), `CodeBlock` (header, copy, line numbers), `PageError` (Alert + retry, `role="alert"`), `SkeletonCard`; retune `PageHeader` and `Section` typography to §3 and the description to `text-[0.9375rem] leading-7`.
- Styles: promote `ag-track` and `landing-code` / `hero-code-line` / `tok-*` from `landing.css` to `ui.css`; move the specular highlight into `.lp-frame`.
- Acceptance of the foundation PR: landing `/` unchanged in both modes; `/practice`, `/contest`, `/auth`, `/roadmap` and 404 render paper/pine; every portal (Select, Dialog, Toast, Command) themed; no double focus ring; mobile browser bar matches `#16231E` / `#F5F5EF`.
