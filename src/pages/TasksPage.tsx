import { useMemo } from 'react';
import { TaskList } from '../components/tasks/TaskList';
import { TaskQuickAdd } from '../components/tasks/TaskQuickAdd';
import { useTodayDate } from '../hooks/useTodayDate';
import { formatDayPanelHeading } from '../lib/dates';
import { selectOverdueTasks, selectTodayTasks } from '../store/selectors';
import { useDaybookStore } from '../store/useDaybookStore';

export function TasksPage() {
  const today = useTodayDate();
  const tasks = useDaybookStore((s) => s.tasks);

  const heading = useMemo(() => formatDayPanelHeading(today, today), [today]);
  const overdue = useMemo(() => selectOverdueTasks(tasks, today), [tasks, today]);
  const todayTasks = useMemo(() => selectTodayTasks(tasks, today), [tasks, today]);

  const completedTodayCount = useMemo(
    () => todayTasks.filter((t) => Boolean(t.completedAt)).length,
    [todayTasks]
  );
  const remainingTodayCount = todayTasks.length - completedTodayCount;

  return (
    <div className="mx-auto w-full max-w-[880px] px-4 py-6 md:px-8 md:py-9">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="text-[1.75rem] font-bold tracking-[-0.03em] text-ink">
            Tasks
          </h1>
          <p className="mt-1 text-[0.875rem] text-ink-secondary">
            {heading.primary}
          </p>
        </div>

        {todayTasks.length > 0 && (
          <div className="font-mono-label inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-3.5 py-1.5 text-[0.8125rem] text-ink-secondary">
            <span>
              {completedTodayCount.toLocaleString()} / {todayTasks.length.toLocaleString()} done
            </span>
          </div>
        )}
      </div>

      <div className="mt-6">
        <TaskQuickAdd dueDate={today} placeholder="Add a task for today..." />
      </div>

      {overdue.length > 0 && (
        <section aria-labelledby="overdue-heading" className="mt-8">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2
              id="overdue-heading"
              className="text-[1rem] font-semibold tracking-[-0.02em] text-danger"
            >
              Overdue
            </h2>
            <span className="font-mono-label rounded-full bg-danger-subtle px-2.5 py-0.5 text-[0.8125rem] font-medium text-danger">
              {overdue.length.toLocaleString()}
            </span>
          </div>
          <TaskList tasks={overdue} today={today} isOverdue showDueDate />
        </section>
      )}

      <section aria-labelledby="today-heading" className="mt-8">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h2
            id="today-heading"
            className="text-[1rem] font-semibold tracking-[-0.02em] text-ink"
          >
            Today
          </h2>
          {todayTasks.length > 0 && (
            <span className="font-mono-label text-[0.8125rem] text-ink-secondary">
              {remainingTodayCount.toLocaleString()} remaining
            </span>
          )}
        </div>

        {todayTasks.length > 0 ? (
          <TaskList tasks={todayTasks} today={today} />
        ) : (
          <div className="rounded-[var(--radius-md)] border border-hairline bg-surface px-5 py-10 text-center">
            <p className="text-[0.875rem] font-medium text-ink">
              Nothing scheduled for today.
            </p>
            <p className="mt-1 text-[0.8125rem] text-ink-muted">
              Add a task above, or schedule ahead in Calendar.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
