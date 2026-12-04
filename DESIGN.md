# Daybook — Design System & Visual Specification

## 1. Aesthetic Direction

Inspired by [loopsii.com](https://loopsii.com/), Daybook uses a **tactile studio-sheet aesthetic**: cool architectural ash (`#F0F0F0` canvas) paired with crisp white paper modules (`#FFFFFF`, `20px` radius, `1px` `rgba(0,0,0,0.1)` hairlines, zero drop-shadow clutter), high-contrast `#000000` ink with tight `-0.03em` display tracking, monospace tabular dates (`IBM Plex Mono`), and one unmistakable **Acid Lime (`#C4F041`)** accent paired with `#000000` ink for primary CTAs, active navigation pills, today's calendar cell, and completed checkboxes. Dark mode shifts to deep charcoal obsidian (`#0E0F0E` canvas, `#161816` modules) where `#C4F041` reads crisply against dark surfaces—keeping the workspace calm, opinionated, and completely free of marketing fluff or decorative gradients.

---

## 2. Colour Tokens (Light + Dark)

Defined as CSS custom properties in `src/index.css` (`:root` for light, `.dark` for dark, applied before first paint via `index.html`). All text pairings meet or exceed WCAG AA `4.5:1` contrast (solid `--accent` `#C4F041` always pairs with `--accent-fg` `#000000` at `15.1:1`).

| Token | Role | Light (`:root`) | Dark (`.dark`) |
| --- | --- | --- | --- |
| `--bg-canvas` | Studio canvas & sidebar rail | `#F0F0F0` | `#0E0F0E` |
| `--bg-surface` | Module sheet / Day panel / Dialog | `#FFFFFF` | `#161816` |
| `--bg-subtle` | Hover rows, secondary pill, segmented track | `#E4E4E2` | `#222522` |
| `--bg-muted` | Calendar out-of-month cells, disabled tint | `#E9E9E7` | `#121412` |
| `--border-hairline` | `1px` structural dividers & cell borders | `rgba(0, 0, 0, 0.10)` | `rgba(255, 255, 255, 0.10)` |
| `--border-strong` | Focused input edge & selected ring | `rgba(0, 0, 0, 0.24)` | `rgba(255, 255, 255, 0.24)` |
| `--text-primary` | Headings, task titles, note body | `#0A0A0A` | `#F4F4F2` |
| `--text-secondary` | Subheadings, dates, note excerpts | `#525252` | `#A3A6A1` |
| `--text-muted` | Placeholders, completed task text, out-of-month days | `#737373` | `#747772` |
| `--accent` | Active nav pill, today fill, primary CTA, checkboxes | `#C4F041` | `#C4F041` |
| `--accent-hover` | Primary CTA hover | `#D2F562` | `#D2F562` |
| `--accent-ink` | High-contrast accent text/links on surface | `#3F5B00` | `#C4F041` |
| `--accent-subtle` | Selected calendar day / subtle lime wash | `rgba(196, 240, 65, 0.22)` | `rgba(196, 240, 65, 0.15)` |
| `--accent-fg` | Text/icon on solid `--accent` | `#0A0A0A` | `#0A0A0A` |
| `--danger` | Overdue indicator, delete action | `#DC2626` | `#F87171` |
| `--danger-subtle` | Overdue tint & destructive hover | `rgba(220, 38, 38, 0.08)` | `rgba(248, 113, 113, 0.14)` |
| `--dot-task` | Calendar task dot | `#0A0A0A` | `#C4F041` |
| `--dot-note` | Calendar Day note activity dot | `#0D9488` | `#2DD4BF` |
| `--scrim` | Modal / Drawer backdrop | `rgba(10, 10, 10, 0.42)` | `rgba(0, 0, 0, 0.64)` |

---

## 3. Typography & Type Scale

### 3.1 Self-Hosted Fonts (`public/fonts/` + `src/fonts.css`)
- **Primary Font (`--font-sans` & `--font-mono`)**: **`JetBrains Mono Variable`** (weight range `100..800`, self-hosted at `/fonts/jetbrains-mono-latin-wght-normal.woff2`) — crisp technical monospace across the entire workspace, paired with `font-variant-numeric: tabular-nums`.

### 3.2 Strict 3-Size Body Scale (+ Exempt `<h1>` / Wordmark)
Zero `< 13px` (`0.8125rem`) text above the fold; consistent body scale across prose and lists; sentence-case UI labels.

| Token | Size | Weight | Line Height | Tracking | Usage |
| --- | --- | --- | --- | --- | --- |
| `--text-page-title` (`<h1>`, exempt) | `28px` (`1.75rem`) | `700` | `1.1` | `-0.03em` | Page headers (`Home`, `Tasks`, `Notes`, `Calendar`) & wordmark |
| `--text-heading` (`<h2>` / `<h3>`) | `16px` (`1rem`) | `600` | `1.3` | `-0.02em` | Module headers (`Overdue`, `Today`, `Day notes`, note titles) |
| `--text-body` | `14px` (`0.875rem`) | `400` / `500` | `1.5` | `-0.005em` | Task titles, note body prose (`<= 65ch`), nav items, calendar day numbers, buttons |
| `--text-sm` | `13px` (`0.8125rem`) | `400` / `500` | `1.4` | `0em` | Mono dates, timestamps, counts, note excerpts |

---

## 4. Spacing, Layout & Radius

- **Base unit**: `4px` grid (`4, 8, 12, 16, 20, 24, 32, 48px`).
- **Layout structure**:
  - Desktop (`>= 768px`): Fixed `236px` left studio rail + fluid workspace (`max-width: 1080px` bento grid on Home; `max-width: 880px` focused list on Tasks; `max-width: 1200px` split grid on Calendar & Notes).
  - Mobile (`< 768px`): Edge-to-edge studio canvas with `56px` + `env(safe-area-inset-bottom)` bottom tab bar; all interactive touch targets `>= 44px × 44px`; `font-size >= 16px` on coarse-pointer inputs.
- **Border Radius**:
  - `--radius-xs`: `8px` — Checkboxes, compact calendar day cells, small buttons
  - `--radius-sm`: `12px` — Inputs, list rows, menu items, inline editors
  - `--radius-md`: `18px` — Module cards, Popovers, Dialogs, Calendar grid, Day Panel
  - `--radius-lg`: `22px` — Mobile bottom drawer sheet (top corners)
  - `--radius-pill`: `9999px` — Primary action buttons, active nav pill, today circle, activity dots

---

## 5. Motion Rules (`emil-design-eng` + `gemini-frontend-design`)

- **Curves**: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`.
- **Budgets**: `:active` press `scale(0.97)` at `120ms`; tooltips/popovers `150ms` enter / `120ms` exit (origin-aware `var(--transform-origin)`); dialogs `200ms` enter / `150ms` exit; Day Panel `220ms` enter / `160ms` exit; directional tab cross-slide (`200ms` `EASE_OUT` via frozen `TabStage` + `200ms` GPU-composited sliding nav pill); cold-load intro curtain (`~920ms` reveal + lift, `prefers-reduced-motion` skips); month transitions `180ms`; Sonner toasts `400ms ease`.
- **Restraints**: Zero `transition: all`, zero `ease-in`, zero `scale(0)`, zero animation on keyboard-driven actions, composite-only properties (`transform`, `opacity`), `@media (hover: hover) and (pointer: fine)` hover gating, and `prefers-reduced-motion` honored everywhere.

---

## 6. UI Libraries Picked & Why (`pick-ui-library`)

- **`@base-ui/react`**: Accessible `Dialog`, `Drawer`, `Popover`, `Menu`, `Select` primitives.
- **`sonner`**: Undo toasts for destructive actions.
- **`motion`**: Interruptible `AnimatePresence` transitions and `MotionConfig reducedMotion="user"`.
- **`react-virtuoso`**: Virtualized task lists for 500+ tasks/day.
- **`clsx` + `class-variance-authority`**: Conditional classes & variants.
- **`zustand`**: Persisted state store with versioned storage adapter.
- **`lucide-react`** *(outside curated list)*: Crisp `1.5px`-stroke vector icons.

---

## 7. Session Taste Rules (`learn-taste`)

- **Avoid generic SaaS blue templates; use the Loopsii-inspired `#F0F0F0` / `#FFFFFF` / `#000000` / `#C4F041` acid-lime studio palette with crisp `1px` hairlines and pill controls.**
  Why: Gives Daybook an intentional, studio-grade editorial personality instead of looking like a default Tailwind app.
  <!-- 2026-12-04: "the web ui is more generic , consider this site https://loopsii.com/ take this as inspiration and redesign the site" -->
- **Task descriptions must be explicitly discoverable on quick-add AND editable on every existing task.**
  Why: Icon-only description toggles get overlooked and users need to add or refine descriptions after a task already exists.
  <!-- 2026-12-04: "and there is no way to add a description to the tasks" -->
- **No hero banners, decorative gradients, or stock imagery anywhere in Daybook.**
  Why: Productivity tool, not a marketing site.
  <!-- 2026-12-04: "This is an app, not a marketing page: no hero, no decorative gradients, no stock imagery." -->
- **Label the two note stores strictly `"Notes"` and `"Day notes"`.**
  Why: Separate stores that never sync.
  <!-- 2026-12-04: "Label them 'Notes' and 'Day notes' in the UI." -->
- **Destructive actions use a Sonner Undo toast instead of a confirm dialog (exception: deleting a Notes section containing notes).**
  <!-- 2026-12-04: "Destructive actions use an undo toast instead of a confirm dialog (exception: deleting a section with notes)." -->
- **Use `JetBrains Mono Variable` across the workspace, with a cold-load studio curtain intro and directional tab + sliding nav-pill transitions.**
  <!-- 2026-12-04: "change the font to the jetbrains mono , add a stunning intro animation when the site initialy loads . and add a transition animation between a tabs" -->
- **Never animate high-frequency or keyboard-driven actions; keep mobile touch targets `>= 44px`.**
  <!-- 2026-12-04: "Do not animate high-frequency or keyboard-driven actions." / "I will use this on my phone" -->
