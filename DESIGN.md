# Daybook — Design System & Visual Specification

## 1. Aesthetic Direction

Daybook is built as an **archival stone-and-ink workspace**: calm, crisp, and high-signal like a well-typeset paper planner paired with a precision desktop utility. Light mode uses cool gallery stone surfaces (`#F7F8FA` canvas, `#FFFFFF` elevated panels) with deep charcoal ink (`#111418`) and hairline `1px` borders instead of nested boxes or drop-shadow clutter; dark mode shifts to deep slate-charcoal ink (`#101214` canvas, `#171A1E` panels) with soft off-white type (`#ECEEF0`) to eliminate glare during late-night planning. One restrained **Cobalt Blueprint (`#2563EB` light / `#5B93FF` dark)** accent marks active selection, today's date, primary actions, and focus rings, while semantic crimson is reserved strictly for overdue dates and destructive delete actions—with zero decorative gradients, eyebrow kickers, chips, or marketing chrome.

---

## 2. Colour Tokens (Light + Dark)

Defined as CSS custom properties in `src/index.css` (`:root` for light, `.dark` for dark, applied before first paint via `index.html`). All text pairings meet or exceed WCAG AA `4.5:1` contrast.

| Token | Role | Light (`:root`) | Dark (`.dark`) |
| --- | --- | --- | --- |
| `--bg-canvas` | App background & sidebar | `#F7F8FA` | `#101214` |
| `--bg-surface` | Primary content surface / Day panel / Sheet | `#FFFFFF` | `#171A1E` |
| `--bg-subtle` | Hover rows, secondary inputs, active nav pill | `#EFF1F5` | `#20242A` |
| `--bg-muted` | Calendar out-of-month cells, disabled tint | `#F2F4F7` | `#14171A` |
| `--border-hairline` | `1px` structural dividers & cell borders | `#E4E7EC` | `#262B33` |
| `--border-strong` | Input borders, focused container edge | `#CFD5DF` | `#373E49` |
| `--text-primary` | Headings, task titles, note body | `#111418` | `#ECEEF0` |
| `--text-secondary` | Subheadings, dates, note excerpts | `#4E5663` | `#A4ACB9` |
| `--text-muted` | Placeholders, completed task text, out-of-month days | `#68707D` | `#7A828E` |
| `--accent` | Today ring, active tab, primary CTA, focus ring | `#2563EB` | `#5B93FF` |
| `--accent-hover` | Primary CTA hover | `#1D4ED8` | `#74A4FF` |
| `--accent-subtle` | Active nav / selected calendar day tint | `rgba(37, 99, 235, 0.09)` | `rgba(91, 147, 255, 0.14)` |
| `--accent-fg` | Text on solid `--accent` | `#FFFFFF` | `#0B111E` |
| `--danger` | Overdue indicator, delete action | `#DC2626` | `#F87171` |
| `--danger-subtle` | Overdue pill/tint & destructive hover | `rgba(220, 38, 38, 0.08)` | `rgba(248, 113, 113, 0.12)` |
| `--dot-note` | Calendar Day note activity dot | `#0D9488` | `#2DD4BF` |
| `--scrim` | Modal / Drawer backdrop | `rgba(17, 20, 24, 0.36)` | `rgba(0, 0, 0, 0.56)` |

---

## 3. Typography & Type Scale

### 3.1 Self-Hosted Fonts (`public/fonts/` + `src/fonts.css`)
- **UI Sans (`--font-sans`)**: **`Plus Jakarta Sans Variable`** (weight range `200..800`, self-hosted at `/fonts/plus-jakarta-sans-latin-wght-normal.woff2`) — non-Inter/non-Roboto geometric sans paired with `font-variant-numeric: tabular-nums` for calendar day numbers and counts.
- **Mono (`--font-mono`)**: **`IBM Plex Mono`** (`400`, `500`, self-hosted at `/fonts/ibm-plex-mono-latin-400-normal.woff2` and `500`) — available for tabular/date metadata if needed.
- *Note*: FontPool MCP was skipped per user instruction (`"ignore fontpool and continue"`) and WOFF2 assets were self-hosted directly into `public/fonts/` without adding unapproved npm dependencies.

### 3.2 Strict 3-Size Body Scale (+ Exempt `<h1>` / Wordmark)
Per `gemini-frontend-design`: zero `< 13px` (`0.8125rem`) text above the fold, consistent body scale across prose and lists, sentence-case UI labels (no `ALL CAPS` kickers).

| Token | Size | Weight | Line Height | Tracking | Usage |
| --- | --- | --- | --- | --- | --- |
| `--text-page-title` (`<h1>`, exempt) | `24px` (`1.5rem`) | `600` | `1.2` | `-0.025em` | Page headers (`Home`, `Tasks`, `Notes`, `Calendar`) & wordmark (`18px` in sidebar) |
| `--text-heading` (`<h2>` / `<h3>`) | `16px` (`1rem`) | `600` | `1.35` | `-0.015em` | Section headers (`Overdue`, `Today`, `Day notes`, note titles) |
| `--text-body` | `14px` (`0.875rem`) | `400` / `500` | `1.5` | `0em` | Task titles, note body prose (`<= 65ch`), nav items, calendar day numbers, buttons |
| `--text-sm` | `13px` (`0.8125rem`) | `400` / `500` | `1.4` | `0em` | Timestamps, due/completed dates, note excerpts, helper hints |

---

## 4. Spacing, Layout & Radius

- **Base unit**: `4px` grid (`4, 8, 12, 16, 20, 24, 32, 48px`).
- **Layout structure**:
  - Desktop (`>= 768px`): Fixed `224px` left sidebar + fluid main stage (`max-width: 920px` centered for Home/Tasks, full available width up to `1160px` for Calendar + Day Panel and Notes split view).
  - Mobile (`< 768px`): Full-bleed single-column view with `56px` + `env(safe-area-inset-bottom)` fixed bottom tab bar; all interactive touch targets `>= 44px × 44px`; `font-size >= 16px` on mobile text inputs (or `text-base md:text-sm`) to prevent iOS Safari auto-zoom on focus.
- **Border Radius**:
  - `--radius-xs`: `6px` — Checkboxes, compact calendar day cells, inline action buttons
  - `--radius-sm`: `8px` — Nav items, inputs, list rows, menu items
  - `--radius-md`: `12px` — Popovers, Dialogs, Calendar grid container, Day Panel
  - `--radius-lg`: `16px` — Mobile bottom drawer sheet (top corners)
  - `--radius-full`: `9999px` — Calendar activity dots (`5px`) & circular today ring (optional)

---

## 5. Motion Rules (`emil-design-eng` + `gemini-frontend-design`)

### 5.1 Easing & Duration Tokens
```css
:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
}
```

| Interaction | Duration | Curve / Spring | Notes |
| --- | --- | --- | --- |
| Button / interactive press (`:active`) | `120ms` | `var(--ease-out)` | `transform: scale(0.97)` on press; never `transition: all` |
| Hover surface tint | `150ms` | `ease` | Gated behind `@media (hover: hover) and (pointer: fine)` |
| Tooltips & small popovers | `150ms` enter / `120ms` exit | `var(--ease-out)` | Origin-aware (`transform-origin: var(--transform-origin)`), start from `scale(0.96); opacity: 0` (never `scale(0)`), `[data-instant]` skips delay/animation on subsequent tooltip hovers |
| Dialogs & Month/Year picker | `200ms` enter / `160ms` exit | `var(--ease-out)` | Modals stay `transform-origin: center` |
| Calendar Day Panel (Desktop slide / Mobile Drawer) | `260ms` enter / `200ms` exit | `var(--ease-drawer)` or Motion spring (`duration: 0.32, bounce: 0`) | Interruptible; exit faster than enter |
| Task add / complete / delete | `180ms` | `var(--ease-out)` | Disabled automatically when list has `> 50` items so 500-task days stay instantaneous |
| Month change / Tab change | `180ms` | `var(--ease-out)` | Subtle horizontal nudge (`8px`) + opacity; skipped on keyboard navigation |
| Toasts (Sonner) | `400ms` | `ease` | Handled natively by Sonner |

### 5.2 Strict Motion Restraints
1. **Zero animation on keyboard-driven actions**: Arrow-key navigation inside the calendar grid, `Enter` quick-adds, and keyboard tab switching stay instant.
2. **Composite-only properties**: Only `transform`, `opacity`, and `clip-path` are animated (never `height`, `width`, `margin`, or `padding` in CSS transitions).
3. **Never `ease-in`**, never `transition: all`, never `scale(0)`.
4. **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` disables translational/scale motion and preserves subtle `150ms` opacity fades for comprehension; `motion` components respect `useReducedMotion()`.

---

## 6. UI Libraries Picked & Why (`pick-ui-library`)

| Need | Library | Why (per `pick-ui-library`) |
| --- | --- | --- |
| Dialogs, Popovers, Menus, Selects, Tooltips | **`@base-ui/react`** | Recommended unstyled, accessible primitive suite (`Dialog`, `Popover`, `Menu`, `Select`, `Tooltip`); handles focus trapping, ARIA, Escape dismissal, and exposes `--transform-origin` for origin-aware popovers. |
| Mobile bottom sheets | **`@base-ui/react` (`Drawer`)** | Recommended mobile drawer primitive (`@base-ui/react/drawer`); provides 1:1 touch tracking, momentum swipe-to-dismiss, and damping for the mobile Calendar Day Panel and Settings/Picker sheets. |
| Undo toasts & feedback | **`sonner`** | Recommended toast library; interruptible CSS transitions, timer pause on hidden tab, and first-class Undo button support for destructive actions. |
| Task / Day / Month transitions | **`motion`** | Recommended animation library for interruptible springs, `AnimatePresence` exit transitions (Day Panel, task removal), and `useReducedMotion()`. |
| 500-task list virtualization | **`react-virtuoso`** | Recommended virtualization library; handles variable-height task rows (with expandable descriptions) cleanly without pagination hacks. |
| Conditional classes & component variants | **`clsx` + `class-variance-authority`** | Recommended class utilities (`clsx` for conditional flags, `cva` for typed button/control variants). |
| State & persistence | **`zustand`** | Recommended state store; `persist` middleware wraps our versioned `localStorage` adapter. |
| Icons *(outside curated list)* | **`lucide-react`** | `pick-ui-library` does not include an icon library; `lucide-react` provides clean, uniform `1.5px`-stroke vector icons with full tree-shaking. |

---

## 7. Session Taste Rules (`learn-taste`)

> No silent edits or visual reverts occurred during Phases 1–4. The rules below capture the explicit design and interaction constraints stated by the user in this session.

### Surfaces & Copy
- **No hero banners, decorative gradients, or stock imagery anywhere in Daybook.**
  Why: Daybook is a calm, dense-but-airy productivity tool, not a marketing site.
  <!-- 2026-12-04: "Calm, fast, dense-but-airy productivity tool. Light + dark, one accent colour. This is an app, not a marketing page: no hero, no decorative gradients, no stock imagery." -->
- **Label the two note stores strictly `"Notes"` (Notes tab / Home recent notes) and `"Day notes"` (Calendar day panel).**
  Why: They are separate stores that never sync; distinct labels prevent user confusion.
  <!-- 2026-12-04: "Notes (Notes tab) and Day notes (Calendar) are two separate stores that never sync. ... Label them 'Notes' and 'Day notes' in the UI." -->

### Typography
- **Never default `--font-sans` to Inter or Roboto; self-host fonts locally in `public/fonts/` + `src/fonts.css`.**
  Why: Intentional non-default typography and local-only execution with zero external font requests.
  <!-- 2026-12-04: "Do not default to Inter or Roboto. Install to public/fonts, write CSS to src/fonts.css, import it in main.tsx." / "ignore fontpool and continue" -->

### Interaction & Motion
- **Destructive actions use a Sonner Undo toast instead of a confirm dialog, except deleting a Notes section that contains notes (which opens `DeleteSectionDialog`).**
  Why: Keeps everyday task/note deletion fast and reversible while protecting multi-note sections from accidental bulk loss.
  <!-- 2026-12-04: "Destructive actions use an undo toast instead of a confirm dialog (exception: deleting a section with notes)." -->
- **Never animate high-frequency or keyboard-driven actions (arrow-key calendar navigation, keyboard-submitted task quick-adds, keyboard month jumps).**
  Why: Motion on frequent keyboard actions makes a productivity tool feel sluggish.
  <!-- 2026-12-04: "Do not animate high-frequency or keyboard-driven actions." -->
- **All mobile interactive controls (`< 768px`) maintain at least `44px` touch targets, `16px` minimum input font-size on coarse pointers, and `env(safe-area-inset-*)` clearance.**
  Why: Primary daily use on a mobile phone without accidental tap misses, iOS input zoom, or clipped navigation.
  <!-- 2026-12-04: "touch targets of at least 44px on mobile" / "I will use this on my phone" -->
