import { Drawer } from '@base-ui/react/drawer';
import { Plus, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useRef, useState, type FormEvent } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { formatDayPanelHeading, formatShortLocalDate } from '../../lib/dates';
import { TRANSITION_PANEL_ENTER, TRANSITION_PANEL_EXIT } from '../../lib/motion';
import {
  selectDayNotesForDate,
  selectTasksCompletedOnDate,
  selectTasksDueOnDate,
} from '../../store/selectors';
import { useDaybookStore } from '../../store/useDaybookStore';
import type { LocalDateString } from '../../types/models';
import { TaskList } from '../tasks/TaskList';
import { TaskQuickAdd } from '../tasks/TaskQuickAdd';
import { TaskRow } from '../tasks/TaskRow';
import { DayNoteItem } from './DayNoteItem';

interface DayPanelProps {
  date: LocalDateString | null;
  today: LocalDateString;
  onClose: () => void;
}

function DayPanelBody({
  date,
  today,
}: {
  date: LocalDateString;
  today: LocalDateString;
}) {
  const tasks = useDaybookStore((s) => s.tasks);
  const dayNotes = useDaybookStore((s) => s.dayNotes);
  const addDayNote = useDaybookStore((s) => s.addDayNote);

  const dueTasks = useMemo(() => selectTasksDueOnDate(tasks, date), [tasks, date]);
  const completedTasks = useMemo(
    () => selectTasksCompletedOnDate(tasks, date),
    [tasks, date]
  );
  const notesForDay = useMemo(
    () => selectDayNotesForDate(dayNotes, date),
    [dayNotes, date]
  );

  const [composerOpen, setComposerOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  const handleAddDayNote = (e: FormEvent) => {
    e.preventDefault();
    if (!noteBody.trim() && !noteTitle.trim()) return;
    addDayNote({
      date,
      title: noteTitle.trim() || undefined,
      body: noteBody,
    });
    setNoteTitle('');
    setNoteBody('');
    setComposerOpen(false);
  };

  return (
    <div className="space-y-6">
      <section aria-labelledby="day-due-heading">
        <div className="mb-2.5 flex items-baseline justify-between gap-2">
          <h3
            id="day-due-heading"
            className="text-[1rem] font-semibold tracking-[-0.015em] text-ink"
          >
            Tasks due
          </h3>
          {dueTasks.length > 0 && (
            <span className="text-[0.8125rem] text-ink-secondary tabular-nums">
              {dueTasks.length.toLocaleString()}
            </span>
          )}
        </div>

        <TaskQuickAdd
          dueDate={date}
          compact
          placeholder={`Add task for ${formatShortLocalDate(date, today)}...`}
        />

        {dueTasks.length > 0 ? (
          <div className="mt-2.5">
            <TaskList
              tasks={dueTasks}
              today={today}
              useWindowScroll={false}
              maxContainerHeight={280}
            />
          </div>
        ) : (
          <p className="mt-2.5 text-[0.8125rem] text-ink-muted">
            No tasks scheduled for this day.
          </p>
        )}
      </section>

      <section aria-labelledby="day-completed-heading">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h3
            id="day-completed-heading"
            className="text-[1rem] font-semibold tracking-[-0.015em] text-ink"
          >
            Completed that day
          </h3>
          {completedTasks.length > 0 && (
            <span className="text-[0.8125rem] text-ink-secondary tabular-nums">
              {completedTasks.length.toLocaleString()}
            </span>
          )}
        </div>

        {completedTasks.length > 0 ? (
          <div className="rounded-[var(--radius-md)] border border-hairline bg-surface px-2">
            {completedTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                today={today}
                showDueDate={task.dueDate !== date}
              />
            ))}
          </div>
        ) : (
          <p className="text-[0.8125rem] text-ink-muted">
            No tasks completed on this day.
          </p>
        )}
      </section>

      <section aria-labelledby="day-notes-heading">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <h3
            id="day-notes-heading"
            className="text-[1rem] font-semibold tracking-[-0.015em] text-ink"
          >
            Day notes
          </h3>
          {!composerOpen && (
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="pressable hover-surface inline-flex min-h-[44px] items-center gap-1 rounded-full border border-hairline bg-canvas px-3 text-[0.8125rem] font-semibold text-ink md:min-h-[32px]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add day note</span>
            </button>
          )}
        </div>

        {composerOpen && (
          <form
            onSubmit={handleAddDayNote}
            className="mb-3 rounded-[var(--radius-sm)] border border-border-strong bg-surface p-3"
          >
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Title (optional)"
              aria-label="New day note title"
              className="w-full bg-transparent text-base font-medium text-ink placeholder:text-ink-muted focus:outline-none md:text-[0.875rem]"
            />
            <textarea
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="Write a day note..."
              aria-label="New day note body"
              rows={3}
              autoFocus
              className="mt-2 w-full resize-y border-t border-hairline bg-transparent pt-2 text-base text-ink placeholder:text-ink-muted focus:outline-none md:text-[0.875rem]"
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setComposerOpen(false);
                  setNoteTitle('');
                  setNoteBody('');
                }}
                className="pressable hover-surface min-h-[44px] rounded-full px-3.5 text-[0.8125rem] font-medium text-ink-secondary md:min-h-[32px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!noteBody.trim() && !noteTitle.trim()}
                className="pressable min-h-[44px] rounded-full bg-accent px-4 text-[0.8125rem] font-semibold text-accent-fg hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-muted md:min-h-[32px]"
              >
                Save note
              </button>
            </div>
          </form>
        )}

        {notesForDay.length > 0 ? (
          <div className="space-y-2">
            {notesForDay.map((dn) => (
              <DayNoteItem key={dn.id} dayNote={dn} />
            ))}
          </div>
        ) : (
          !composerOpen && (
            <p className="text-[0.8125rem] text-ink-muted">
              No day notes for this date yet.
            </p>
          )
        )}
      </section>
    </div>
  );
}

export function DayPanel({ date, today, onClose }: DayPanelProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const reduceMotion = useReducedMotion();
  const lastDateRef = useRef<LocalDateString | null>(date);
  if (date) {
    lastDateRef.current = date;
  }
  const activeDate = date ?? lastDateRef.current;

  const heading = useMemo(
    () => (activeDate ? formatDayPanelHeading(activeDate, today) : { primary: '' }),
    [activeDate, today]
  );

  if (isDesktop) {
    if (!date) return null;

    return (
      <motion.aside
        aria-label={`Day panel for ${heading.primary}`}
        initial={{
          opacity: 0,
          transform: reduceMotion ? 'translateX(0px)' : 'translateX(16px)',
        }}
        animate={{
          opacity: 1,
          transform: 'translateX(0px)',
          transition: TRANSITION_PANEL_ENTER,
        }}
        exit={{
          opacity: 0,
          transform: reduceMotion ? 'translateX(0px)' : 'translateX(12px)',
          transition: TRANSITION_PANEL_EXIT,
        }}
        className="w-full shrink-0 rounded-[var(--radius-md)] border border-hairline bg-surface p-5 md:w-[390px] lg:w-[430px]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-hairline pb-4">
          <div className="min-w-0">
            <h2 className="text-[1.0625rem] font-bold tracking-[-0.02em] text-ink">
              {heading.primary}
            </h2>
            {heading.relative && (
              <p className="mt-1 inline-block rounded-full bg-accent px-2.5 py-0.5 text-[0.8125rem] font-semibold text-accent-fg">
                {heading.relative}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close day panel"
            className="pressable hover-surface inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hairline text-ink-secondary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5">
          <DayPanelBody date={date} today={today} />
        </div>
      </motion.aside>
    );
  }

  return (
    <Drawer.Root
      open={Boolean(date)}
      swipeDirection="down"
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-40 bg-scrim transition-opacity duration-200 data-[ending-style]:duration-150 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <Drawer.Viewport className="fixed inset-0 z-50 flex items-end justify-center">
          <Drawer.Popup
            style={{
              paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
            }}
            className="flex max-h-[88dvh] w-full flex-col rounded-t-[var(--radius-lg)] border-t border-hairline bg-surface text-ink shadow-2xl [transform:translateY(var(--drawer-swipe-movement-y,0px))] transition-transform duration-250 ease-[var(--ease-drawer)] data-[ending-style]:duration-200 data-[starting-style]:[transform:translateY(100%)] data-[ending-style]:[transform:translateY(100%)] data-[swiping]:transition-none motion-reduce:transition-opacity motion-reduce:data-[starting-style]:[transform:translateY(0px)] motion-reduce:data-[ending-style]:[transform:translateY(0px)] motion-reduce:data-[starting-style]:opacity-0 motion-reduce:data-[ending-style]:opacity-0"
          >
            <div className="flex justify-center pt-2.5 pb-1">
              <div className="h-1 w-10 rounded-full bg-border-strong" aria-hidden="true" />
            </div>

            <div className="flex items-start justify-between gap-3 border-b border-hairline px-4 pb-3 pt-1">
              <div className="min-w-0">
                <Drawer.Title className="text-[1.0625rem] font-bold tracking-[-0.02em] text-ink">
                  {heading.primary}
                </Drawer.Title>
                {heading.relative && (
                  <p className="mt-1 inline-block rounded-full bg-accent px-2.5 py-0.5 text-[0.8125rem] font-semibold text-accent-fg">
                    {heading.relative}
                  </p>
                )}
              </div>
              <Drawer.Close
                aria-label="Close day panel"
                className="pressable hover-surface inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline text-ink-secondary"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </Drawer.Close>
            </div>

            <Drawer.Content className="flex-1 overflow-y-auto overscroll-contain px-4 pt-4">
              {activeDate && <DayPanelBody date={activeDate} today={today} />}
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
