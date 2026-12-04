import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { MonthGrid } from '../components/calendar/MonthGrid';
import { TaskList } from '../components/tasks/TaskList';
import { TaskQuickAdd } from '../components/tasks/TaskQuickAdd';
import { useTodayDate } from '../hooks/useTodayDate';
import {
  formatDayPanelHeading,
  formatMonthYear,
  formatShortLocalDate,
  formatYearMonthKey,
  getMonthGridDates,
  isoTimestampToLocalDate,
  parseLocalDate,
  shiftMonth,
} from '../lib/dates';
import { TRANSITION_MONTH } from '../lib/motion';
import {
  selectMonthActivityMap,
  selectOverdueTasks,
  selectRecentNotes,
  selectTodayTasks,
} from '../store/selectors';
import { useDaybookStore } from '../store/useDaybookStore';

interface MonthMotionState {
  direction: -1 | 1;
  animate: boolean;
}

const monthVariants = {
  enter: ({ direction, animate }: MonthMotionState) => ({
    opacity: animate ? 0 : 1,
    transform: animate ? `translateX(${direction * 12}px)` : 'translateX(0px)',
  }),
  center: {
    opacity: 1,
    transform: 'translateX(0px)',
  },
  exit: ({ direction, animate }: MonthMotionState) => ({
    opacity: animate ? 0 : 1,
    transform: animate ? `translateX(${direction * -12}px)` : 'translateX(0px)',
  }),
};

export function HomePage() {
  const today = useTodayDate();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const tasks = useDaybookStore((s) => s.tasks);
  const dayNotes = useDaybookStore((s) => s.dayNotes);
  const notes = useDaybookStore((s) => s.notes);
  const sections = useDaybookStore((s) => s.sections);
  const weekStartsOn = useDaybookStore((s) => s.preferences.weekStartsOn);

  const initialMonth = useMemo(() => {
    const parsed = parseLocalDate(today) ?? new Date();
    return { year: parsed.getFullYear(), monthIndex: parsed.getMonth() };
  }, [today]);

  const [viewMonth, setViewMonth] = useState(initialMonth);
  const [monthMotion, setMonthMotion] = useState<MonthMotionState>({
    direction: 1,
    animate: false,
  });

  const visibleDates = useMemo(
    () => getMonthGridDates(viewMonth.year, viewMonth.monthIndex, weekStartsOn),
    [viewMonth.year, viewMonth.monthIndex, weekStartsOn]
  );

  const activityMap = useMemo(
    () => selectMonthActivityMap(tasks, dayNotes, visibleDates),
    [tasks, dayNotes, visibleDates]
  );

  const heading = useMemo(() => formatDayPanelHeading(today, today), [today]);
  const overdueTasks = useMemo(() => selectOverdueTasks(tasks, today), [tasks, today]);
  const todayTasks = useMemo(() => selectTodayTasks(tasks, today), [tasks, today]);
  const recentNotes = useMemo(
    () => selectRecentNotes(notes, sections, 5),
    [notes, sections]
  );

  const updateMonth = (year: number, monthIndex: number, animate: boolean) => {
    const currentTotal = viewMonth.year * 12 + viewMonth.monthIndex;
    const nextTotal = year * 12 + monthIndex;
    const direction: -1 | 1 = nextTotal >= currentTotal ? 1 : -1;
    setMonthMotion({ direction, animate: animate && !reduceMotion });
    setViewMonth({ year, monthIndex });
  };

  const handleShiftMonth = (delta: number) => {
    const next = shiftMonth(viewMonth.year, viewMonth.monthIndex, delta);
    updateMonth(next.year, next.monthIndex, true);
  };

  const monthKey = formatYearMonthKey(viewMonth.year, viewMonth.monthIndex);

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 md:px-8 md:py-9">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="text-[1.75rem] font-bold tracking-[-0.03em] text-ink">
            Home
          </h1>
          <p className="mt-1 text-[0.875rem] text-ink-secondary">
            {heading.primary}
          </p>
        </div>

        <span className="font-mono-label rounded-full border border-hairline bg-surface px-3.5 py-1.5 text-[0.8125rem] text-ink-secondary">
          {today}
        </span>
      </div>

      {/* Bento studio workspace */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[350px_minmax(0,1fr)] lg:items-start">
        {/* Compact Month Calendar */}
        <section
          aria-labelledby="home-calendar-heading"
          className="rounded-[var(--radius-md)] border border-hairline bg-surface p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2
              id="home-calendar-heading"
              className="text-[1rem] font-bold tracking-[-0.02em] text-ink tabular-nums"
            >
              {formatMonthYear(viewMonth.year, viewMonth.monthIndex)}
            </h2>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => handleShiftMonth(-1)}
                className="pressable hover-surface inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-secondary md:h-8 md:w-8"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => handleShiftMonth(1)}
                className="pressable hover-surface inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-secondary md:h-8 md:w-8"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="overflow-x-clip">
            <AnimatePresence mode="popLayout" initial={false} custom={monthMotion}>
              <motion.div
                key={monthKey}
                custom={monthMotion}
                variants={monthVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={monthMotion.animate ? TRANSITION_MONTH : { duration: 0 }}
              >
                <MonthGrid
                  compact
                  year={viewMonth.year}
                  monthIndex={viewMonth.monthIndex}
                  weekStartsOn={weekStartsOn}
                  today={today}
                  selectedDate={null}
                  activityMap={activityMap}
                  onSelectDate={(date) => navigate(`/calendar/${date}`)}
                  onRequestMonthChange={(year, monthIndex) =>
                    updateMonth(year, monthIndex, false)
                  }
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-hairline pt-3">
            <div className="flex items-center gap-3 text-[0.8125rem] text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-dot-task" aria-hidden="true" />
                Tasks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-dot-note" aria-hidden="true" />
                Day notes
              </span>
            </div>

            <Link
              to="/calendar"
              className="pressable hover-surface inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 text-[0.8125rem] font-semibold text-ink md:min-h-[32px]"
            >
              <span>Open</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Right column: Today's Tasks + Recent Notes */}
        <div className="min-w-0 space-y-8">
          <section aria-labelledby="home-tasks-heading">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h2
                  id="home-tasks-heading"
                  className="text-[1rem] font-bold tracking-[-0.02em] text-ink"
                >
                  Today's tasks
                </h2>
                {overdueTasks.length > 0 && (
                  <Link
                    to="/tasks"
                    className="font-mono-label rounded-full bg-danger-subtle px-2.5 py-0.5 text-[0.8125rem] font-medium text-danger hover:underline"
                  >
                    {overdueTasks.length.toLocaleString()} overdue
                  </Link>
                )}
              </div>

              <Link
                to="/tasks"
                className="pressable hover-surface inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 text-[0.8125rem] font-semibold text-ink md:min-h-[32px]"
              >
                <span>All tasks</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <TaskQuickAdd
              dueDate={today}
              compact
              placeholder="Quick-add a task for today..."
            />

            {todayTasks.length > 0 ? (
              <div className="mt-3">
                <TaskList
                  tasks={todayTasks}
                  today={today}
                  useWindowScroll={false}
                  maxContainerHeight={340}
                />
              </div>
            ) : (
              <div className="mt-3 rounded-[var(--radius-md)] border border-hairline bg-surface px-4 py-6 text-center">
                <p className="text-[0.875rem] text-ink-muted">
                  No tasks scheduled for today.
                </p>
              </div>
            )}
          </section>

          <section aria-labelledby="home-notes-heading">
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <h2
                id="home-notes-heading"
                className="text-[1rem] font-bold tracking-[-0.02em] text-ink"
              >
                Recent notes
              </h2>
              <Link
                to="/notes"
                className="pressable hover-surface inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 text-[0.8125rem] font-semibold text-ink md:min-h-[32px]"
              >
                <span>All notes</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {recentNotes.length > 0 ? (
              <div className="divide-y divide-hairline overflow-hidden rounded-[var(--radius-md)] border border-hairline bg-surface">
                {recentNotes.map(({ note, sectionName }) => {
                  const updatedLocal = isoTimestampToLocalDate(note.updatedAt);
                  const dateLabel = updatedLocal
                    ? formatShortLocalDate(updatedLocal, today)
                    : '';
                  const excerpt = note.body.trim().split('\n')[0] ?? '';

                  return (
                    <Link
                      key={note.id}
                      to={`/notes/${note.sectionId}?noteId=${note.id}`}
                      className="hover-surface flex min-h-[60px] items-start justify-between gap-3 px-4 py-3.5 transition-colors duration-150"
                    >
                      <div className="min-w-0 flex-1">
                        <p
                          dir="auto"
                          title={note.title.trim() || undefined}
                          className="truncate text-[0.875rem] font-semibold text-ink"
                        >
                          {note.title.trim() || 'Untitled note'}
                        </p>
                        {excerpt && (
                          <p dir="auto" className="mt-0.5 truncate text-[0.8125rem] text-ink-secondary">
                            {excerpt}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-0.5 text-[0.8125rem] text-ink-muted">
                        <span dir="auto" className="max-w-[120px] truncate font-medium">
                          {sectionName}
                        </span>
                        {dateLabel && (
                          <span className="font-mono-label">{dateLabel}</span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-[var(--radius-md)] border border-hairline bg-surface px-4 py-7 text-center">
                <p className="text-[0.875rem] text-ink-secondary">No notes yet.</p>
                <Link
                  to="/notes"
                  className="pressable mt-3 inline-flex min-h-[44px] items-center rounded-full bg-accent px-4 text-[0.875rem] font-semibold text-accent-fg shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] hover:bg-accent-hover md:min-h-[34px]"
                >
                  Create a note
                </Link>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
