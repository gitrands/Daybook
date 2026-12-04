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
  weekStartsOn: 0 | 1;
}

export interface DaybookPersistedData {
  tasks: Task[];
  sections: NoteSection[];
  notes: Note[];
  dayNotes: DayNote[];
  preferences: UserPreferences;
}

export interface DaybookSnapshot extends DaybookPersistedData {
  version: number;
}
