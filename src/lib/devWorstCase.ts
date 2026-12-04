import { addDaysLocal, getTodayLocalDate } from './dates';
import type { DaybookPersistedData, Task, UserPreferences } from '../types/models';

/** Dev-only worst-case fixture dataset based on break-ui CATALOG.md (never shipped in prod). */
export function buildWorstCaseSnapshot(
  preferences: UserPreferences,
  taskCount = 500
): DaybookPersistedData {
  const today = getTodayLocalDate();
  const yesterday = addDaysLocal(today, -1);
  const tomorrow = addDaysLocal(today, 1);
  const nowIso = new Date().toISOString();

  const edgeTasks: Task[] = [
    {
      id: 'wc-1',
      title: 'J',
      dueDate: today,
      createdAt: nowIso,
    },
    {
      id: 'wc-2',
      title:
        'Follow up with bartholomew.fitzgerald@northwind-industries-holdings.example.com regarding https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved',
      description:
        'Unbreakable email + URL + long details: Aleksandra Wiśniewska-Kowalczyk & Đặng Thị Ngọc Hân reviewed Q3 Board Deck — FINAL (revised) v12 [approved by legal].pdf.',
      dueDate: today,
      createdAt: nowIso,
    },
    {
      id: 'wc-3',
      title: 'نور الهدى عبد الرحمن — مراجعة التصميم النهائي',
      description: 'RTL Arabic title and mixed punctuation check.',
      dueDate: today,
      createdAt: nowIso,
    },
    {
      id: 'wc-4',
      title: '👩🏽‍💻 Priya & 王秀英: Benachrichtigungseinstellungen check',
      dueDate: yesterday,
      createdAt: nowIso,
    },
    {
      id: 'wc-5',
      title: 'Completed past task finished today',
      dueDate: yesterday,
      completedAt: nowIso,
      createdAt: nowIso,
    },
    {
      id: 'wc-6',
      title: 'Future scheduled task for tomorrow',
      dueDate: tomorrow,
      createdAt: nowIso,
    },
  ];

  const bulkTasks: Task[] = Array.from(
    { length: Math.max(0, taskCount - 3) },
    (_, i) => ({
      id: `wc-bulk-${i}`,
      title: `Task #${i + 1} — verify 500-item scroll & selection smoothness`,
      dueDate: today,
      createdAt: new Date(Date.now() + i).toISOString(),
    })
  );

  return {
    tasks: [...edgeTasks, ...bulkTasks],
    sections: [
      {
        id: 'wc-sec-1',
        name: 'Paramètres de confidentialité et de sécurité',
        order: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'wc-sec-2',
        name: 'A',
        order: 1,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
    notes: [
      {
        id: 'wc-note-1',
        sectionId: 'wc-sec-1',
        title:
          'Q3 Board Deck — FINAL (revised) v12 [approved by legal].pdf & Đặng Thị Ngọc Hân',
        body: 'Line one with <script>alert(1)</script> literal text.\n\nSecond paragraph checking measure and readability across mobile and desktop viewports.',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
      {
        id: 'wc-note-2',
        sectionId: 'wc-sec-2',
        title: 'x',
        body: '',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
    dayNotes: [
      {
        id: 'wc-dn-1',
        date: today,
        title: '🦊 Fox standup notes',
        body: 'Reviewed bartholomew.fitzgerald@northwind-industries-holdings.example.com rollout.',
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
    preferences,
  };
}
