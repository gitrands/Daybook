import { describe, expect, it } from 'vitest';
import {
  createDaybookPersistStorage,
  exportDaybookJson,
  normalizePersistedData,
  parseImportedDaybookJson,
} from '../storage/daybookStorage';
import type { StorageBackend } from '../storage/backend';
import type { DayNote, Note, NoteSection, Task } from '../types/models';
import {
  selectDayNotesForDate,
  selectMonthActivityMap,
  selectNotesBySection,
  selectOrderedSections,
  selectOverdueTasks,
  selectRecentNotes,
  selectTasksCompletedOnDate,
  selectTasksDueOnDate,
  selectTodayTasks,
} from './selectors';

const makeTask = (overrides: Partial<Task> & { id: string; dueDate: string }): Task => ({
  title: `Task ${overrides.id}`,
  createdAt: '2026-12-01T09:00:00.000Z',
  ...overrides,
});

describe('Daybook selectors (single source of truth)', () => {
  const today = '2026-12-04';

  const localDec04Iso = new Date(2026, 11, 4, 14, 30, 0).toISOString();
  const localDec02Iso = new Date(2026, 11, 2, 20, 0, 0).toISOString();

  const tasks: Task[] = [
    makeTask({ id: 'overdue-1', dueDate: '2026-12-02', createdAt: '2026-12-02T08:00:00.000Z' }),
    makeTask({ id: 'overdue-2', dueDate: '2026-12-03', createdAt: '2026-12-03T08:00:00.000Z' }),
    makeTask({
      id: 'past-completed-today',
      dueDate: '2026-12-01',
      completedAt: localDec04Iso,
    }),
    makeTask({
      id: 'past-completed-earlier',
      dueDate: '2026-12-02',
      completedAt: localDec02Iso,
    }),
    makeTask({ id: 'today-1', dueDate: '2026-12-04', createdAt: '2026-12-04T07:00:00.000Z' }),
    makeTask({
      id: 'today-done',
      dueDate: '2026-12-04',
      createdAt: '2026-12-04T06:00:00.000Z',
      completedAt: localDec04Iso,
    }),
    makeTask({ id: 'future-1', dueDate: '2026-12-05', createdAt: '2026-12-04T10:00:00.000Z' }),
  ];

  it('selectOverdueTasks returns only incomplete tasks strictly before today sorted by dueDate', () => {
    const overdue = selectOverdueTasks(tasks, today);
    expect(overdue.map((t) => t.id)).toEqual(['overdue-1', 'overdue-2']);
  });

  it('selectTodayTasks returns tasks due today with incomplete first, and future tasks surface automatically when today advances', () => {
    const dec4 = selectTodayTasks(tasks, '2026-12-04');
    expect(dec4.map((t) => t.id)).toEqual(['today-1', 'today-done']);

    // When calendar advances to 2026-12-05, future-1 appears in Today automatically
    const dec5 = selectTodayTasks(tasks, '2026-12-05');
    expect(dec5.map((t) => t.id)).toEqual(['future-1']);
    // And uncompleted today-1 becomes overdue on 2026-12-05
    expect(selectOverdueTasks(tasks, '2026-12-05').map((t) => t.id)).toEqual([
      'overdue-1',
      'overdue-2',
      'today-1',
    ]);
  });

  it('selectTasksDueOnDate and selectTasksCompletedOnDate resolve local dates accurately', () => {
    expect(selectTasksDueOnDate(tasks, '2026-12-04').map((t) => t.id)).toEqual([
      'today-1',
      'today-done',
    ]);
    expect(
      selectTasksCompletedOnDate(tasks, '2026-12-04').map((t) => t.id)
    ).toContain('past-completed-today');
    expect(
      selectTasksCompletedOnDate(tasks, '2026-12-04').map((t) => t.id)
    ).toContain('today-done');
    expect(selectTasksCompletedOnDate(tasks, '2026-12-02').map((t) => t.id)).toEqual([
      'past-completed-earlier',
    ]);
  });

  it('keeps Notes and Day notes strictly separate and computes month dots in O(N)', () => {
    const dayNotes: DayNote[] = [
      {
        id: 'dn-1',
        date: '2026-12-04',
        title: 'Standup',
        body: 'Discussed roadmap',
        createdAt: '2026-12-04T09:00:00.000Z',
        updatedAt: '2026-12-04T09:00:00.000Z',
      },
      {
        id: 'dn-2',
        date: '2026-12-10',
        body: 'Dentist at 4pm',
        createdAt: '2026-12-04T11:00:00.000Z',
        updatedAt: '2026-12-04T11:00:00.000Z',
      },
    ];

    expect(selectDayNotesForDate(dayNotes, '2026-12-04').map((d) => d.id)).toEqual([
      'dn-1',
    ]);

    const visible = ['2026-12-01', '2026-12-04', '2026-12-05', '2026-12-10', '2026-12-11'];
    const activity = selectMonthActivityMap(tasks, dayNotes, visible);

    expect(activity['2026-12-01']).toEqual({
      dueCount: 1,
      incompleteDueCount: 0,
      completedCount: 0,
      dayNoteCount: 0,
      hasAnyTask: true,
      hasDayNote: false,
    });
    expect(activity['2026-12-04']).toEqual({
      dueCount: 2,
      incompleteDueCount: 1,
      completedCount: 2,
      dayNoteCount: 1,
      hasAnyTask: true,
      hasDayNote: true,
    });
    expect(activity['2026-12-10']).toEqual({
      dueCount: 0,
      incompleteDueCount: 0,
      completedCount: 0,
      dayNoteCount: 1,
      hasAnyTask: false,
      hasDayNote: true,
    });
    expect(activity['2026-12-11']?.hasAnyTask).toBe(false);
    expect(activity['2026-12-11']?.hasDayNote).toBe(false);
  });

  it('orders sections, filters section notes, and selects recent notes', () => {
    const sections: NoteSection[] = [
      { id: 's2', name: 'Personal', order: 1, createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-01T00:00:00Z' },
      { id: 's1', name: 'Work', order: 0, createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-01T00:00:00Z' },
    ];
    const notes: Note[] = [
      { id: 'n1', sectionId: 's1', title: 'Old work', body: 'A', createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-01T00:00:00Z' },
      { id: 'n2', sectionId: 's2', title: 'Groceries', body: 'Milk', createdAt: '2026-12-02T00:00:00Z', updatedAt: '2026-12-04T12:00:00Z' },
      { id: 'n3', sectionId: 's1', title: 'Spec', body: 'Draft', createdAt: '2026-12-03T00:00:00Z', updatedAt: '2026-12-03T00:00:00Z' },
    ];

    expect(selectOrderedSections(sections).map((s) => s.id)).toEqual(['s1', 's2']);
    expect(selectNotesBySection(notes, 's1').map((n) => n.id)).toEqual(['n3', 'n1']);
    expect(selectRecentNotes(notes, sections, 2)).toEqual([
      { note: notes[1], sectionName: 'Personal' },
      { note: notes[2], sectionName: 'Work' },
    ]);
  });

  it('handles 500 tasks in a single day cleanly and accurately', () => {
    const bigTasks: Task[] = Array.from({ length: 500 }, (_, i) =>
      makeTask({
        id: `t-${i}`,
        dueDate: today,
        createdAt: `2026-12-04T00:00:${String(i % 60).padStart(2, '0')}.000Z`,
      })
    );
    expect(selectTodayTasks(bigTasks, today)).toHaveLength(500);
    const activity = selectMonthActivityMap(bigTasks, [], [today]);
    expect(activity[today]?.dueCount).toBe(500);
  });
});

describe('Storage validation, fallback, and export/import', () => {
  it('falls back safely on corrupt JSON without crashing and backs up raw data', () => {
    const storeMap = new Map<string, string>();
    const memoryBackend: StorageBackend = {
      readRaw: (k) => storeMap.get(k) ?? null,
      writeRaw: (k, v) => {
        storeMap.set(k, v);
      },
      removeRaw: (k) => {
        storeMap.delete(k);
      },
    };

    storeMap.set('daybook:v1', '{corrupt json');
    const storage = createDaybookPersistStorage(memoryBackend);
    expect(storage.getItem('daybook:v1')).toBeNull();
    expect(storeMap.get('daybook:corrupt-backup')).toBe('{corrupt json');
  });

  it('drops invalid dates or orphan notes during normalization and round-trips export/import', () => {
    const normalized = normalizePersistedData({
      tasks: [
        { id: '1', title: 'Valid', dueDate: '2026-12-04', createdAt: '2026-12-04T00:00:00Z' },
        { id: '2', title: 'Bad date', dueDate: '2026-02-30', createdAt: '2026-12-04T00:00:00Z' },
        { id: '3', title: '   ', dueDate: '2026-12-04', createdAt: '2026-12-04T00:00:00Z' },
      ],
      sections: [{ id: 'sec-1', name: 'Work', order: 0, createdAt: '2026-12-01T00:00:00Z' }],
      notes: [
        { id: 'n-1', sectionId: 'sec-1', title: 'Ok', body: 'hi', createdAt: '2026-12-01T00:00:00Z' },
        { id: 'n-orphan', sectionId: 'missing', title: 'Orphan', body: '', createdAt: '2026-12-01T00:00:00Z' },
      ],
      dayNotes: [
        { id: 'dn-1', date: '2026-12-04', body: 'Valid day note', createdAt: '2026-12-04T00:00:00Z' },
      ],
    });

    expect(normalized.tasks.map((t) => t.id)).toEqual(['1']);
    expect(normalized.notes.map((n) => n.id)).toEqual(['n-1']);

    const json = exportDaybookJson(normalized);
    const reimported = parseImportedDaybookJson(json);
    expect(reimported.ok).toBe(true);
    if (reimported.ok) {
      expect(reimported.data.tasks).toHaveLength(1);
      expect(reimported.data.dayNotes).toHaveLength(1);
    }

    expect(parseImportedDaybookJson('not json').ok).toBe(false);
    expect(parseImportedDaybookJson('{"hello":"world"}').ok).toBe(false);
  });
});
