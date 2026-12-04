# Daybook — Architecture & Implementation Plan (Phase 0)

> Local-only personal workspace uniting **Notes**, **Tasks**, and **Calendar** around a single client-side store with a replaceable storage adapter.

---

## 1. Data Model & Versioning

All persistent state lives in a single versioned snapshot (`CURRENT_SCHEMA_VERSION = 1`) stored under `localStorage` key `daybook:v1`.

### 1.1 Entities (`src/types/models.ts`)

```ts
/** Local calendar date formatted strictly as 'YYYY-MM-DD'. Never parsed via `new Date(str)`. */
export type LocalDateString = string;

export interface Task {
  id: string;
  title: string;
  description?: string;
  /** Local date ('YYYY-MM-DD') the task is scheduled/due. */
  dueDate: LocalDateString;
  /** ISO 8601 timestamp when completed; undefined if incomplete. */
  completedAt?: string;
  /** ISO 8601 creation timestamp. */
  createdAt: string;
}

export interface NoteSection {
  id: string;
  name: string;
  /** Sort order among sections (0-indexed ascending). */
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  sectionId: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface DayNote {
  id: string;
  /** Local date ('YYYY-MM-DD') this day note belongs to. */
  date: LocalDateString;
  title?: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export type ThemePreference = 'system' | 'light' | 'dark';

export interface UserPreferences {
  theme: ThemePreference;
  weekStartsOn: 0 | 1; // 0 = Sunday (default), 1 = Monday
}

export interface DaybookPersistedState {
  version: number;
  tasks: Task[];
  sections: NoteSection[];
  notes: Note[];
  dayNotes: DayNote[];
  preferences: UserPreferences;
}
```

### 1.2 Data Integrity Rules
1. **Single source of truth for Tasks**: `tasks: Task[]` is the only task collection. Home, Tasks tab, Calendar month dots, and Calendar day panel all derive their views via pure selectors over `tasks`.
2. **Strict store separation**: `notes` (`Note[]` + `NoteSection[]`) and `dayNotes` (`DayNote[]`) are independent collections that never sync or cross-reference each other.
3. **Local-date discipline**: Every `dueDate` and `DayNote.date` is `'YYYY-MM-DD'` in the user's local timezone. `completedAt` is an ISO timestamp whose day is resolved via `isoTimestampToLocalDate(completedAt)` (local calendar year/month/day, never UTC string slicing).
4. **Replaceable Storage Layer (`src/storage/`)**:
   - `StorageBackend` interface (`readRaw()`, `writeRaw()`, `clear()`) decoupled from Zustand so a future sync/API backend can replace `localStorage`.
   - Safe JSON parser + runtime schema validator (`validateAndMigrateSnapshot`) with fallback to empty default state (saving corrupt raw payload to `daybook:corrupt-backup` so user data isn't silently lost if malformed).
   - Export (`daybook-backup-YYYY-MM-DD.json`) and Import (full schema validation + confirmation dialog before replacing state, or clean error toast on invalid JSON).

---

## 2. Date Helpers (`src/lib/dates.ts`)

Built on `date-fns` with **zero** `new Date('YYYY-MM-DD')` calls:

| Helper | Signature | Behavior |
| --- | --- | --- |
| `getTodayLocalDate` | `(now?: Date) => LocalDateString` | Uses `format(now, 'yyyy-MM-dd')` in local timezone. |
| `parseLocalDate` | `(dateStr: LocalDateString) => Date \| null` | Splits `'YYYY-MM-DD'`, creates `new Date(y, m - 1, d)`, verifies exact Y/M/D round-trip (rejects e.g. `2026-02-30`). |
| `isValidLocalDate` | `(dateStr: string) => boolean` | Regex + `parseLocalDate(...) !== null`. |
| `formatLocalDate` | `(date: Date) => LocalDateString` | `format(date, 'yyyy-MM-dd')`. |
| `isoTimestampToLocalDate` | `(iso: string) => LocalDateString \| null` | Parses full ISO timestamp with `new Date(iso)`, checks `!isNaN`, returns `format(d, 'yyyy-MM-dd')` in local timezone. |
| `compareLocalDates` | `(a: LocalDateString, b: LocalDateString) => number` | Safe `-1 / 0 / 1` comparison. |
| `addDaysLocal` | `(dateStr: LocalDateString, amount: number) => LocalDateString` | Parses locally, applies `addDays` from `date-fns`, formats back. |
| `getMonthGridDates` | `(year: number, monthIndex: number, weekStartsOn: 0 \| 1) => LocalDateString[]` | Generates the 35 or 42 `'YYYY-MM-DD'` cells covering full weeks for the month grid. |
| `formatMonthYear` | `(year: number, monthIndex: number) => string` | E.g. `"December 2026"`. |
| `formatDayPanelHeading` | `(dateStr: LocalDateString, todayStr: LocalDateString) => string` | Friendly heading (e.g., `"Friday, Dec 4, 2026"` + `"Today"` / `"Yesterday"` / `"Tomorrow"` tag when applicable). |

**Live Midnight Rollover (`src/hooks/useTodayDate.ts`)**: Subscribes to `visibilitychange`, window `focus`, and a timeout targeting the next local midnight so future-dated tasks automatically appear in Today if the app stays open across midnight.

---

## 3. Pure Selectors (`src/store/selectors.ts`)

All selectors are pure functions `(stateSlice, date) => result`, unit-tested with Vitest.

| Selector | Purpose | Rule |
| --- | --- | --- |
| `selectOverdueTasks(tasks, today)` | Overdue group in Tasks tab & Home overdue count | `t.dueDate < today && !t.completedAt`, sorted by `dueDate` asc, then `createdAt` asc. |
| `selectTodayTasks(tasks, today)` | Today list in Tasks tab & Home widget | `t.dueDate === today`, sorted incomplete first (`!completedAt`), then `createdAt` asc (completed tasks sorted by `completedAt` desc). |
| `selectTasksDueOnDate(tasks, targetDate)` | Calendar day panel "Due" list | `t.dueDate === targetDate`, incomplete first, then `createdAt` asc. |
| `selectTasksCompletedOnDate(tasks, targetDate)` | Calendar day panel "Completed" list | `Boolean(t.completedAt) && isoTimestampToLocalDate(t.completedAt) === targetDate`, sorted by `completedAt` desc. |
| `selectDayNotesForDate(dayNotes, targetDate)` | Calendar day panel "Day notes" list | `dn.date === targetDate`, sorted by `createdAt` asc. |
| `selectMonthActivityMap(tasks, dayNotes, visibleDates)` | Dots on Home compact calendar & Calendar month grid | Returns `Record<LocalDateString, { hasIncompleteTask: boolean; hasCompletedTask: boolean; hasAnyTask: boolean; hasDayNote: boolean }>` over visible cells (a day shows a task dot if any task has `dueDate === d` OR `isoTimestampToLocalDate(completedAt) === d`, and a Day note dot if any Day note has `date === d`). |
| `selectRecentNotes(notes, sections, limit = 5)` | Home "Recent notes" list | Joins each note with its section name, sorted by `updatedAt` desc, sliced to `limit`. |
| `selectNotesBySection(notes, sectionId)` | Notes tab list for active section | `n.sectionId === sectionId`, sorted by `updatedAt` desc. |
| `selectOrderedSections(sections)` | Notes tab section list | Sorted by `order` asc, then `createdAt` asc. |

---

## 4. Routes (`src/App.tsx` via React Router v7/v8)

| Path | Page Component | Behavior |
| --- | --- | --- |
| `/` | `HomePage` | Compact month calendar, today's tasks with quick-add, recent notes. |
| `/tasks` | `TasksPage` | Overdue group (if any) + Today's tasks + quick-add + expandable descriptions. |
| `/notes` | `NotesPage` | Sections list + active section's notes + editor. |
| `/notes/:sectionId` | `NotesPage` | Deep-links to a specific section; falls back cleanly if section ID is missing. |
| `/calendar` | `CalendarPage` | Full month grid (defaults to current month; accepts `?month=YYYY-MM` search param to preserve viewed month when closing day panel). |
| `/calendar/:date` | `CalendarPage` | Opens the month containing `:date` and opens the Day Panel for `:date` (e.g. `/calendar/2026-12-04`). Invalid `:date` redirects to `/calendar` with an error toast. |
| `*` | Redirect to `/` | Safe fallback. |

---

## 5. Component Tree

```text
App
├── ErrorBoundary
├── StoreHydrationGate / ThemeSync
├── Toaster (Sonner)
└── AppShell
    ├── DesktopSidebar (md+: Home, Notes, Tasks, Calendar, SettingsDialog trigger, Theme toggle)
    ├── MobileTopBar (<md: Daybook title + Theme toggle + SettingsDialog trigger)
    ├── MainViewport (Outlet)
    │   ├── HomePage
    │   │   ├── CompactMonthCalendar (today highlight, activity dots, click day -> /calendar/:date)
    │   │   ├── HomeTodayTasks (overdue link if >0, quick-add input, Today task rows)
    │   │   └── HomeRecentNotes (recent Notes list -> click opens /notes/:sectionId)
    │   ├── TasksPage
    │   │   ├── TaskQuickAdd (title + optional description toggle)
    │   │   ├── OverdueTaskGroup (collapsible/headered group when overdue.length > 0)
    │   │   └── VirtualizedTaskList (Virtuoso when >40 items, standard list otherwise)
    │   │       └── TaskRow (checkbox, title, expandable description, delete -> undo toast)
    │   ├── CalendarPage
    │   │   ├── MonthToolbar (Prev/Next month, Today button, MonthYearPicker Popover)
    │   │   ├── CalendarMonthGrid (custom 7-col grid, roving tabindex arrow-key navigation, activity dots)
    │   │   └── CalendarDayPanel (Desktop: persistent/animated right side panel; Mobile: Base UI Drawer bottom sheet)
    │   │       ├── DayPanelHeader (formatted date, close button)
    │   │       ├── DayDueTasksSection (quick-add for targetDate, Virtuoso-ready TaskRows)
    │   │       ├── DayCompletedTasksSection (tasks completed on targetDate, with uncomplete toggle)
    │   │       └── DayNotesSection (add/edit/delete Day notes for targetDate)
    │   └── NotesPage
    │       ├── SectionSidebar / MobileSectionSelector (create, inline rename, delete)
    │       ├── ConfirmDeleteSectionDialog (Base UI Dialog — only shown when section has notes)
    │       ├── NoteList (notes in active section + "New note" button)
    │       └── NoteEditor (title input + free-text textarea + delete -> undo toast)
    └── MobileBottomNav (<md: 44px+ tab targets for Home, Notes, Tasks, Calendar)
```

---

## 6. File Structure

```text
daybook/ (workspace root)
├── index.html                    # Inline no-flash theme script + viewport meta
├── package.json
├── vite.config.ts
├── vitest.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── public/
│   └── fonts/                    # Self-hosted .woff2 files installed via FontPool
├── src/
│   ├── main.tsx                  # Imports ./fonts.css, ./index.css, mounts <App />
│   ├── fonts.css                 # @font-face declarations generated by FontPool
│   ├── index.css                 # Tailwind v4 @import + theme tokens + motion/reduced-motion rules
│   ├── App.tsx                   # BrowserRouter, Routes, Toaster, AppShell
│   ├── types/
│   │   └── models.ts             # Task, NoteSection, Note, DayNote, PersistedState types
│   ├── lib/
│   │   ├── cn.ts                 # clsx wrapper
│   │   ├── id.ts                 # crypto.randomUUID() with safe fallback
│   │   ├── dates.ts              # Local-date-only helpers (date-fns)
│   │   └── dates.test.ts         # Vitest unit tests for date helpers
│   ├── storage/
│   │   ├── backend.ts            # StorageBackend interface + LocalStorageBackend
│   │   └── daybookStorage.ts     # Versioned snapshot parser, validator, migrator, export/import
│   ├── store/
│   │   ├── useDaybookStore.ts    # Zustand store + persist middleware + undo restore helpers
│   │   ├── selectors.ts          # Pure selectors over tasks, notes, sections, dayNotes
│   │   └── selectors.test.ts     # Vitest unit tests for all selectors & midnight rollover cases
│   ├── hooks/
│   │   ├── useTodayDate.ts       # Reactive local 'YYYY-MM-DD' updated on focus/midnight
│   │   └── useMediaQuery.ts      # Responsive breakpoint helper (e.g., Desktop panel vs Mobile Drawer)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.tsx
│   │   │   ├── DesktopSidebar.tsx
│   │   │   ├── MobileBottomNav.tsx
│   │   │   └── SettingsDialog.tsx # Base UI Dialog for JSON export/import & preferences
│   │   ├── tasks/
│   │   │   ├── TaskQuickAdd.tsx
│   │   │   ├── TaskRow.tsx
│   │   │   └── TaskList.tsx      # Switches to Virtuoso seamlessly for large lists (e.g., 500/day)
│   │   ├── calendar/
│   │   │   ├── MonthYearPicker.tsx # Keyboard-accessible Popover (desktop) / select grid
│   │   │   ├── MonthGrid.tsx     # Roving-tabindex 7-col grid (arrow keys, Home/End, PgUp/PgDn)
│   │   │   ├── DayPanel.tsx      # Responsive container (side panel on desktop, Base UI Drawer on mobile)
│   │   │   └── DayNoteItem.tsx   # Inline add/edit/delete Day note
│   │   └── notes/
│   │       ├── SectionList.tsx
│   │       ├── NoteList.tsx
│   │       ├── NoteEditor.tsx
│   │       └── DeleteSectionDialog.tsx # Base UI Dialog confirmation when section has notes
│   └── pages/
│       ├── HomePage.tsx
│       ├── TasksPage.tsx
│       ├── CalendarPage.tsx
│       └── NotesPage.tsx
```

---

## 7. Dependencies (Exact Approved List)

No dependencies outside this list will be installed unless explicitly approved:

### Runtime Dependencies
- `react`, `react-dom` — UI runtime
- `react-router` — Client-side routing (`/`, `/tasks`, `/notes`, `/calendar/:date`)
- `zustand` — State management + `persist` middleware
- `date-fns` — Pure local date math and formatting
- `@base-ui/react` — Accessible unstyled primitives (Dialog, Drawer, Popover, Menu, Tooltip, Select)
- `sonner` — Undo toasts & notifications
- `motion` — Phase 3 springs, enter/exit, and layout transitions
- `react-virtuoso` — Virtualized lists for 500+ tasks/day without frame drops
- `clsx` — Conditional class composition
- `class-variance-authority` — Typed component variants
- `lucide-react` — Consistent UI icons (outside `pick-ui-library` curated list, which omits an icon package)

### Dev Dependencies
- `vite`, `@vitejs/plugin-react` — Bundler and dev server
- `typescript`, `@types/react`, `@types/react-dom` — Type checking
- `tailwindcss`, `@tailwindcss/vite` — Styling
- `vitest` — Unit tests for `dates.ts` and `selectors.ts`

---

## 8. Explicit Assumptions

1. **No initial seed data clutter (or minimal clean welcome)**: Fresh install starts empty with crisp, actionable empty states (no fake tasks or fake notes polluting the user's Daybook).
2. **Overdue completion behavior**: When an overdue task (`dueDate < today`) is completed in the Tasks tab, it leaves the Overdue group immediately (per *"until completed or deleted"*), triggers an Undo toast, and remains visible under today's "Completed" section in Calendar (`Completed that day = local date of completedAt`).
3. **Completed today visibility**: Tasks due today (`dueDate === today`) remain in the Today list when checked off (struck through at the bottom of the Today list) so the user sees daily progress and can uncomplete directly.
4. **Calendar activity dots**: A calendar day cell shows a task dot when at least one task is due that day (`dueDate === day`) OR completed that day (`localDate(completedAt) === day`), and a distinct Day note dot when at least one Day note exists for that day.
5. **Notes editing**: Auto-saves on change directly to Zustand/localStorage (no "Save" button friction), updating `updatedAt` immediately; deleting a Note, Day note, Task, or empty Section removes immediately and offers a 5-second **Undo** action in Sonner that restores the exact deleted entity/entities with original IDs and timestamps.
6. **JSON Import behavior**: Importing a valid backup JSON file asks confirmation in Settings ("Replace current Daybook data with imported backup?") so accidental clicks don't overwrite active work, and validates every record before replacing state.
7. **Calendar keyboard navigation**: Arrow keys (`ArrowLeft`/`Right`/`Up`/`Down`) move focus day-by-day across the grid (wrapping across weeks and optionally shifting month at month boundaries when pressing Left/Right past grid edges or `PageUp`/`PageDown` for prev/next month), `Home`/`End` jump to week start/end, `Enter`/`Space` opens the day panel.
8. **Single-user, local-only**: No accounts, authentication, or network requests (all fonts self-hosted locally in `public/fonts`).
