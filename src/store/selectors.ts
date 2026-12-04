import { compareLocalDates, isoTimestampToLocalDate } from '../lib/dates';
import type {
  DayNote,
  LocalDateString,
  Note,
  NoteSection,
  Task,
} from '../types/models';

export interface DayActivity {
  dueCount: number;
  incompleteDueCount: number;
  completedCount: number;
  dayNoteCount: number;
  hasAnyTask: boolean;
  hasDayNote: boolean;
}

export interface RecentNoteItem {
  note: Note;
  sectionName: string;
}

function sortIncompleteFirstThenCreated(a: Task, b: Task): number {
  const aDone = Boolean(a.completedAt);
  const bDone = Boolean(b.completedAt);
  if (aDone !== bDone) return aDone ? 1 : -1;
  if (aDone && bDone && a.completedAt && b.completedAt) {
    return b.completedAt.localeCompare(a.completedAt);
  }
  return a.createdAt.localeCompare(b.createdAt);
}

/** Incomplete tasks from dates strictly before `today`. */
export function selectOverdueTasks(
  tasks: readonly Task[],
  today: LocalDateString
): Task[] {
  return tasks
    .filter((t) => !t.completedAt && compareLocalDates(t.dueDate, today) < 0)
    .sort((a, b) => {
      const dateCmp = compareLocalDates(a.dueDate, b.dueDate);
      if (dateCmp !== 0) return dateCmp;
      return a.createdAt.localeCompare(b.createdAt);
    });
}

/** Tasks due on `today` (incomplete first, then completed). */
export function selectTodayTasks(
  tasks: readonly Task[],
  today: LocalDateString
): Task[] {
  return tasks
    .filter((t) => t.dueDate === today)
    .sort(sortIncompleteFirstThenCreated);
}

/** Tasks due on a specific calendar date. */
export function selectTasksDueOnDate(
  tasks: readonly Task[],
  targetDate: LocalDateString
): Task[] {
  return tasks
    .filter((t) => t.dueDate === targetDate)
    .sort(sortIncompleteFirstThenCreated);
}

/** Tasks completed on a specific local calendar date (derived from local date of `completedAt`). */
export function selectTasksCompletedOnDate(
  tasks: readonly Task[],
  targetDate: LocalDateString
): Task[] {
  return tasks
    .filter((t) => {
      if (!t.completedAt) return false;
      return isoTimestampToLocalDate(t.completedAt) === targetDate;
    })
    .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''));
}

/** Day notes belonging to a specific calendar date. */
export function selectDayNotesForDate(
  dayNotes: readonly DayNote[],
  targetDate: LocalDateString
): DayNote[] {
  return dayNotes
    .filter((dn) => dn.date === targetDate)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/**
 * Compute activity dot metadata for a set of visible calendar dates in a single O(N) pass.
 * A day counts as having task activity if any task is due on it OR completed on its local date.
 */
export function selectMonthActivityMap(
  tasks: readonly Task[],
  dayNotes: readonly DayNote[],
  visibleDates: readonly LocalDateString[]
): Record<LocalDateString, DayActivity> {
  const map: Record<LocalDateString, DayActivity> = {};
  const visibleSet = new Set(visibleDates);

  for (const date of visibleDates) {
    map[date] = {
      dueCount: 0,
      incompleteDueCount: 0,
      completedCount: 0,
      dayNoteCount: 0,
      hasAnyTask: false,
      hasDayNote: false,
    };
  }

  for (const task of tasks) {
    if (visibleSet.has(task.dueDate)) {
      const entry = map[task.dueDate]!;
      entry.dueCount += 1;
      if (!task.completedAt) {
        entry.incompleteDueCount += 1;
      }
      entry.hasAnyTask = true;
    }
    if (task.completedAt) {
      const completedDate = isoTimestampToLocalDate(task.completedAt);
      if (completedDate && visibleSet.has(completedDate)) {
        const entry = map[completedDate]!;
        entry.completedCount += 1;
        entry.hasAnyTask = true;
      }
    }
  }

  for (const note of dayNotes) {
    if (visibleSet.has(note.date)) {
      const entry = map[note.date]!;
      entry.dayNoteCount += 1;
      entry.hasDayNote = true;
    }
  }

  return map;
}

/** Sections sorted by explicit order ascending, then creation time. */
export function selectOrderedSections(
  sections: readonly NoteSection[]
): NoteSection[] {
  return [...sections].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.createdAt.localeCompare(b.createdAt);
  });
}

/** Notes within a specific section sorted by most recently updated first. */
export function selectNotesBySection(
  notes: readonly Note[],
  sectionId: string
): Note[] {
  return notes
    .filter((n) => n.sectionId === sectionId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

/** Most recently updated Notes across all sections, paired with their section name. */
export function selectRecentNotes(
  notes: readonly Note[],
  sections: readonly NoteSection[],
  limit = 5
): RecentNoteItem[] {
  const sectionNames = new Map(sections.map((s) => [s.id, s.name]));
  return [...notes]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, Math.max(0, limit))
    .map((note) => ({
      note,
      sectionName: sectionNames.get(note.sectionId) ?? 'Untitled section',
    }));
}
