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
  const remainingTodayCount = useMemo(
    () => todayTasks.filter((t) => !t.completedAt).length,
    [todayTasks]
  );

  return (
    <div className="mx-auto w-full max-w-[920px] px-4 py-6 md:px-8 md:py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-[1.5rem] font-semibold tracking-[-0.025em] text-ink">
          Tasks
        </h1>
        <span className="text-[0.8125rem] text-ink-secondary tabular-nums">
          {heading.primary}
        </span>
      </div>

      <div className="mt-5">
        <TaskQuickAdd dueDate={today} placeholder="Add a task for today..." />
      </div>

      {overdue.length > 0 && (
        <section aria-labelledby="overdue-heading" className="mt-7">
          <div className="mb-2.5 flex items-baseline justify-between gap-2">
            <h2
              id="overdue-heading"
              className="text-[1rem] font-semibold tracking-[-0.015em] text-danger"
            >
              Overdue
            </h2>
            <span className="text-[0.8125rem] text-danger tabular-nums">
              {overdue.length.toLocaleString()}
            </span>
          </div>
          <TaskList tasks={overdue} today={today} isOverdue showDueDate />
        </section>
      )}

      <section aria-labelledby="today-heading" className="mt-7">
        <div className="mb-2.5 flex items-baseline justify-between gap-2">
          <h2
            id="today-heading"
            className="text-[1rem] font-semibold tracking-[-0.015em] text-ink"
          >
            Today
          </h2>
          {todayTasks.length > 0 && (
            <span className="text-[0.8125rem] text-ink-secondary tabular-nums">
              {remainingTodayCount.toLocaleString()} remaining
            </span>
          )}
        </div>

        {todayTasks.length > 0 ? (
          <TaskList tasks={todayTasks} today={today} />
        ) : (
          <div className="rounded-[var(--radius-md)] border border-hairline bg-surface px-4 py-8 text-center">
            <p className="text-[0.875rem] text-ink-secondary">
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
