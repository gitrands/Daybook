import type { PersistStorage, StorageValue } from 'zustand/middleware';
import { isValidLocalDate } from '../lib/dates';
import type {
  DayNote,
  DaybookPersistedData,
  DaybookSnapshot,
  Note,
  NoteSection,
  Task,
  ThemePreference,
  UserPreferences,
} from '../types/models';
import { defaultStorageBackend, type StorageBackend } from './backend';

export const DAYBOOK_STORAGE_KEY = 'daybook:v1';
export const DAYBOOK_CORRUPT_BACKUP_KEY = 'daybook:corrupt-backup';
export const CURRENT_SCHEMA_VERSION = 1;

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'system',
  weekStartsOn: 0,
};

export function createEmptyDaybookData(): DaybookPersistedData {
  return {
    tasks: [],
    sections: [],
    notes: [],
    dayNotes: [],
    preferences: { ...DEFAULT_PREFERENCES },
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asNonEmptyString(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function normalizePreferences(raw: unknown): UserPreferences {
  if (!isObject(raw)) return { ...DEFAULT_PREFERENCES };
  const theme: ThemePreference =
    raw.theme === 'light' || raw.theme === 'dark' || raw.theme === 'system'
      ? raw.theme
      : 'system';
  const weekStartsOn: 0 | 1 = raw.weekStartsOn === 1 ? 1 : 0;
  return { theme, weekStartsOn };
}

function normalizeTask(raw: unknown): Task | null {
  if (!isObject(raw)) return null;
  const id = asNonEmptyString(raw.id);
  const rawTitle = typeof raw.title === 'string' ? raw.title.trim() : null;
  const dueDate = typeof raw.dueDate === 'string' && isValidLocalDate(raw.dueDate) ? raw.dueDate : null;
  const createdAt = asNonEmptyString(raw.createdAt);
  if (!id || !rawTitle || !dueDate || !createdAt) return null;

  const task: Task = {
    id,
    title: rawTitle,
    dueDate,
    createdAt,
  };
  if (typeof raw.description === 'string' && raw.description.length > 0) {
    task.description = raw.description;
  }
  if (typeof raw.completedAt === 'string' && raw.completedAt.length > 0) {
    task.completedAt = raw.completedAt;
  }
  return task;
}

function normalizeSection(raw: unknown, fallbackOrder: number): NoteSection | null {
  if (!isObject(raw)) return null;
  const id = asNonEmptyString(raw.id);
  const name = typeof raw.name === 'string' ? raw.name : null;
  const createdAt = asNonEmptyString(raw.createdAt);
  const updatedAt = asNonEmptyString(raw.updatedAt) ?? createdAt;
  if (!id || name === null || !createdAt || !updatedAt) return null;

  const order = typeof raw.order === 'number' && Number.isFinite(raw.order) ? raw.order : fallbackOrder;
  return { id, name, order, createdAt, updatedAt };
}

function normalizeNote(raw: unknown): Note | null {
  if (!isObject(raw)) return null;
  const id = asNonEmptyString(raw.id);
  const sectionId = asNonEmptyString(raw.sectionId);
  const title = typeof raw.title === 'string' ? raw.title : null;
  const body = typeof raw.body === 'string' ? raw.body : '';
  const createdAt = asNonEmptyString(raw.createdAt);
  const updatedAt = asNonEmptyString(raw.updatedAt) ?? createdAt;
  if (!id || !sectionId || title === null || !createdAt || !updatedAt) return null;

  return { id, sectionId, title, body, createdAt, updatedAt };
}

function normalizeDayNote(raw: unknown): DayNote | null {
  if (!isObject(raw)) return null;
  const id = asNonEmptyString(raw.id);
  const date = typeof raw.date === 'string' && isValidLocalDate(raw.date) ? raw.date : null;
  const body = typeof raw.body === 'string' ? raw.body : null;
  const createdAt = asNonEmptyString(raw.createdAt);
  const updatedAt = asNonEmptyString(raw.updatedAt) ?? createdAt;
  if (!id || !date || body === null || !createdAt || !updatedAt) return null;

  const dayNote: DayNote = { id, date, body, createdAt, updatedAt };
  if (typeof raw.title === 'string' && raw.title.length > 0) {
    dayNote.title = raw.title;
  }
  return dayNote;
}

/** Validate and migrate an untrusted persisted object into normalized DaybookPersistedData. */
export function normalizePersistedData(raw: unknown): DaybookPersistedData {
  if (!isObject(raw)) {
    return createEmptyDaybookData();
  }

  const tasks = Array.isArray(raw.tasks)
    ? raw.tasks.map(normalizeTask).filter((t): t is Task => t !== null)
    : [];

  const sections = Array.isArray(raw.sections)
    ? raw.sections
        .map((item, idx) => normalizeSection(item, idx))
        .filter((s): s is NoteSection => s !== null)
    : [];

  const validSectionIds = new Set(sections.map((s) => s.id));
  const notes = Array.isArray(raw.notes)
    ? raw.notes
        .map(normalizeNote)
        .filter((n): n is Note => n !== null && validSectionIds.has(n.sectionId))
    : [];

  const dayNotes = Array.isArray(raw.dayNotes)
    ? raw.dayNotes.map(normalizeDayNote).filter((d): d is DayNote => d !== null)
    : [];

  const preferences = normalizePreferences(raw.preferences);

  return { tasks, sections, notes, dayNotes, preferences };
}

/** Build a Zustand PersistStorage adapter backed by any StorageBackend. */
export function createDaybookPersistStorage(
  backend: StorageBackend = defaultStorageBackend
): PersistStorage<DaybookPersistedData> {
  return {
    getItem(name: string): StorageValue<DaybookPersistedData> | null {
      const raw = backend.readRaw(name);
      if (!raw) return null;

      try {
        const parsed: unknown = JSON.parse(raw);
        if (!isObject(parsed)) {
          backend.writeRaw(DAYBOOK_CORRUPT_BACKUP_KEY, raw);
          return null;
        }
        const version =
          typeof parsed.version === 'number' && Number.isFinite(parsed.version)
            ? parsed.version
            : CURRENT_SCHEMA_VERSION;
        const state = normalizePersistedData(parsed.state ?? parsed);
        return { state, version };
      } catch {
        // Preserve raw corrupt string before falling back so recovery remains possible.
        backend.writeRaw(DAYBOOK_CORRUPT_BACKUP_KEY, raw);
        return null;
      }
    },

    setItem(name: string, value: StorageValue<DaybookPersistedData>): void {
      const payload = JSON.stringify({
        state: value.state,
        version: value.version ?? CURRENT_SCHEMA_VERSION,
      });
      backend.writeRaw(name, payload);
    },

    removeItem(name: string): void {
      backend.removeRaw(name);
    },
  };
}

/** Serialize current store data into a clean portable backup JSON string. */
export function exportDaybookJson(data: DaybookPersistedData): string {
  const snapshot: DaybookSnapshot = {
    version: CURRENT_SCHEMA_VERSION,
    tasks: data.tasks,
    sections: data.sections,
    notes: data.notes,
    dayNotes: data.dayNotes,
    preferences: data.preferences,
  };
  return JSON.stringify(snapshot, null, 2);
}

export type ImportParseResult =
  | { ok: true; data: DaybookPersistedData }
  | { ok: false; error: string };

/** Parse and strictly validate an imported JSON backup file. */
export function parseImportedDaybookJson(jsonText: string): ImportParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'File is not valid JSON.' };
  }

  if (!isObject(parsed)) {
    return { ok: false, error: 'Backup JSON must be an object.' };
  }

  const candidate = isObject(parsed.state) ? parsed.state : parsed;
  const hasAnyExpectedArray =
    Array.isArray(candidate.tasks) ||
    Array.isArray(candidate.sections) ||
    Array.isArray(candidate.notes) ||
    Array.isArray(candidate.dayNotes);

  if (!hasAnyExpectedArray) {
    return {
      ok: false,
      error: 'File does not look like a Daybook backup (missing tasks/notes data).',
    };
  }

  return {
    ok: true,
    data: normalizePersistedData(candidate),
  };
}
