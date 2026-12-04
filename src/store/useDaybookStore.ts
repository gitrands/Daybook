import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createId } from '../lib/id';
import {
  CURRENT_SCHEMA_VERSION,
  DAYBOOK_STORAGE_KEY,
  createDaybookPersistStorage,
  createEmptyDaybookData,
} from '../storage/daybookStorage';
import type {
  DayNote,
  DaybookPersistedData,
  LocalDateString,
  Note,
  NoteSection,
  Task,
  ThemePreference,
} from '../types/models';

export interface DeletedSectionSnapshot {
  section: NoteSection;
  notes: Note[];
}

interface DaybookActions {
  // Tasks
  addTask: (input: {
    title: string;
    description?: string;
    dueDate: LocalDateString;
  }) => Task;
  toggleTaskCompletion: (id: string, completedAtIso?: string) => void;
  updateTask: (
    id: string,
    patch: Partial<Pick<Task, 'title' | 'description' | 'dueDate'>>
  ) => void;
  deleteTask: (id: string) => Task | null;
  restoreTask: (task: Task) => void;

  // Notes sections
  addSection: (name: string) => NoteSection;
  renameSection: (id: string, name: string) => void;
  deleteSection: (id: string) => DeletedSectionSnapshot | null;
  restoreSection: (snapshot: DeletedSectionSnapshot) => void;

  // Notes
  addNote: (input: { sectionId: string; title?: string; body?: string }) => Note;
  updateNote: (
    id: string,
    patch: Partial<Pick<Note, 'title' | 'body' | 'sectionId'>>
  ) => void;
  deleteNote: (id: string) => Note | null;
  restoreNote: (note: Note) => void;

  // Day notes (Calendar, separate from Notes)
  addDayNote: (input: {
    date: LocalDateString;
    title?: string;
    body: string;
  }) => DayNote;
  updateDayNote: (
    id: string,
    patch: Partial<Pick<DayNote, 'title' | 'body'>>
  ) => void;
  deleteDayNote: (id: string) => DayNote | null;
  restoreDayNote: (dayNote: DayNote) => void;

  // Preferences & Backup
  setTheme: (theme: ThemePreference) => void;
  setWeekStartsOn: (weekStartsOn: 0 | 1) => void;
  replaceAllData: (data: DaybookPersistedData) => void;
}

export type DaybookStore = DaybookPersistedData & DaybookActions;

export const useDaybookStore = create<DaybookStore>()(
  persist(
    (set, get) => ({
      ...createEmptyDaybookData(),

      addTask: ({ title, description, dueDate }) => {
        const trimmedTitle = title.trim();
        const trimmedDesc = description?.trim();
        const newTask: Task = {
          id: createId(),
          title: trimmedTitle,
          ...(trimmedDesc ? { description: trimmedDesc } : {}),
          dueDate,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          tasks: [...state.tasks, newTask],
        }));
        return newTask;
      },

      toggleTaskCompletion: (id, completedAtIso) => {
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id !== id) return task;
            if (task.completedAt) {
              const { completedAt: _removed, ...rest } = task;
              return rest;
            }
            return {
              ...task,
              completedAt: completedAtIso ?? new Date().toISOString(),
            };
          }),
        }));
      },

      updateTask: (id, patch) => {
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id !== id) return task;
            const nextTitle =
              patch.title !== undefined ? patch.title.trim() : task.title;
            const nextDesc =
              patch.description !== undefined
                ? patch.description.trim()
                : task.description;
            const updated: Task = {
              ...task,
              title: nextTitle || task.title,
              dueDate: patch.dueDate ?? task.dueDate,
            };
            if (nextDesc) {
              updated.description = nextDesc;
            } else {
              delete updated.description;
            }
            return updated;
          }),
        }));
      },

      deleteTask: (id) => {
        const existing = get().tasks.find((t) => t.id === id) ?? null;
        if (!existing) return null;
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        }));
        return existing;
      },

      restoreTask: (task) => {
        set((state) => {
          if (state.tasks.some((t) => t.id === task.id)) return state;
          return { tasks: [...state.tasks, task] };
        });
      },

      addSection: (name) => {
        const now = new Date().toISOString();
        const currentSections = get().sections;
        const maxOrder = currentSections.reduce(
          (max, s) => (s.order > max ? s.order : max),
          -1
        );
        const section: NoteSection = {
          id: createId(),
          name: name.trim() || 'Untitled section',
          order: maxOrder + 1,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          sections: [...state.sections, section],
        }));
        return section;
      },

      renameSection: (id, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const now = new Date().toISOString();
        set((state) => ({
          sections: state.sections.map((s) =>
            s.id === id ? { ...s, name: trimmed, updatedAt: now } : s
          ),
        }));
      },

      deleteSection: (id) => {
        const state = get();
        const section = state.sections.find((s) => s.id === id);
        if (!section) return null;
        const notes = state.notes.filter((n) => n.sectionId === id);
        set((prev) => ({
          sections: prev.sections.filter((s) => s.id !== id),
          notes: prev.notes.filter((n) => n.sectionId !== id),
        }));
        return { section, notes };
      },

      restoreSection: (snapshot) => {
        set((state) => {
          const hasSection = state.sections.some(
            (s) => s.id === snapshot.section.id
          );
          const existingNoteIds = new Set(state.notes.map((n) => n.id));
          const notesToRestore = snapshot.notes.filter(
            (n) => !existingNoteIds.has(n.id)
          );
          return {
            sections: hasSection
              ? state.sections
              : [...state.sections, snapshot.section],
            notes: [...state.notes, ...notesToRestore],
          };
        });
      },

      addNote: ({ sectionId, title = '', body = '' }) => {
        const now = new Date().toISOString();
        const note: Note = {
          id: createId(),
          sectionId,
          title,
          body,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          notes: [note, ...state.notes],
        }));
        return note;
      },

      updateNote: (id, patch) => {
        const now = new Date().toISOString();
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === id
              ? {
                  ...n,
                  ...patch,
                  updatedAt: now,
                }
              : n
          ),
        }));
      },

      deleteNote: (id) => {
        const existing = get().notes.find((n) => n.id === id) ?? null;
        if (!existing) return null;
        set((state) => ({
          notes: state.notes.filter((n) => n.id !== id),
        }));
        return existing;
      },

      restoreNote: (note) => {
        set((state) => {
          if (state.notes.some((n) => n.id === note.id)) return state;
          if (!state.sections.some((s) => s.id === note.sectionId)) return state;
          return { notes: [note, ...state.notes] };
        });
      },

      addDayNote: ({ date, title, body }) => {
        const now = new Date().toISOString();
        const trimmedTitle = title?.trim();
        const dayNote: DayNote = {
          id: createId(),
          date,
          ...(trimmedTitle ? { title: trimmedTitle } : {}),
          body,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          dayNotes: [...state.dayNotes, dayNote],
        }));
        return dayNote;
      },

      updateDayNote: (id, patch) => {
        const now = new Date().toISOString();
        set((state) => ({
          dayNotes: state.dayNotes.map((dn) => {
            if (dn.id !== id) return dn;
            const nextTitle =
              patch.title !== undefined ? patch.title.trim() : dn.title;
            const updated: DayNote = {
              ...dn,
              body: patch.body !== undefined ? patch.body : dn.body,
              updatedAt: now,
            };
            if (nextTitle) {
              updated.title = nextTitle;
            } else {
              delete updated.title;
            }
            return updated;
          }),
        }));
      },

      deleteDayNote: (id) => {
        const existing = get().dayNotes.find((dn) => dn.id === id) ?? null;
        if (!existing) return null;
        set((state) => ({
          dayNotes: state.dayNotes.filter((dn) => dn.id !== id),
        }));
        return existing;
      },

      restoreDayNote: (dayNote) => {
        set((state) => {
          if (state.dayNotes.some((dn) => dn.id === dayNote.id)) return state;
          return { dayNotes: [...state.dayNotes, dayNote] };
        });
      },

      setTheme: (theme) => {
        set((state) => ({
          preferences: { ...state.preferences, theme },
        }));
      },

      setWeekStartsOn: (weekStartsOn) => {
        set((state) => ({
          preferences: { ...state.preferences, weekStartsOn },
        }));
      },

      replaceAllData: (data) => {
        set({
          tasks: data.tasks,
          sections: data.sections,
          notes: data.notes,
          dayNotes: data.dayNotes,
          preferences: data.preferences,
        });
      },
    }),
    {
      name: DAYBOOK_STORAGE_KEY,
      version: CURRENT_SCHEMA_VERSION,
      storage: createDaybookPersistStorage(),
      partialize: (state): DaybookPersistedData => ({
        tasks: state.tasks,
        sections: state.sections,
        notes: state.notes,
        dayNotes: state.dayNotes,
        preferences: state.preferences,
      }),
    }
  )
);
