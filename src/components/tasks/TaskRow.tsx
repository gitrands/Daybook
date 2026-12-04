import { Check, ChevronDown, Trash2 } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { cn } from '../../lib/cn';
import { formatShortLocalDate } from '../../lib/dates';
import { EASE_OUT, TRANSITION_UI_EXIT } from '../../lib/motion';
import { useDaybookStore } from '../../store/useDaybookStore';
import type { LocalDateString, Task } from '../../types/models';

interface TaskRowProps {
  task: Task;
  today: LocalDateString;
  showDueDate?: boolean;
  isOverdue?: boolean;
}

export function TaskRow({
  task,
  today,
  showDueDate = false,
  isOverdue = false,
}: TaskRowProps) {
  const toggleTaskCompletion = useDaybookStore((s) => s.toggleTaskCompletion);
  const deleteTask = useDaybookStore((s) => s.deleteTask);
  const restoreTask = useDaybookStore((s) => s.restoreTask);
  const reduceMotion = useReducedMotion();

  const [expanded, setExpanded] = useState(false);
  const isCompleted = Boolean(task.completedAt);
  const hasDescription = Boolean(
    task.description && task.description.trim().length > 0
  );

  const handleToggle = () => {
    const wasCompleted = isCompleted;
    toggleTaskCompletion(task.id);
    if (!wasCompleted && isOverdue) {
      toast('Overdue task completed', {
        action: {
          label: 'Undo',
          onClick: () => toggleTaskCompletion(task.id),
        },
      });
    }
  };

  const handleDelete = () => {
    const removed = deleteTask(task.id);
    if (!removed) return;
    toast('Task deleted', {
      action: {
        label: 'Undo',
        onClick: () => restoreTask(removed),
      },
    });
  };

  return (
    <div className="group border-b border-hairline bg-surface last:border-b-0">
      <div className="flex items-start gap-1.5 py-1.5 md:gap-2 md:py-2">
        <button
          type="button"
          role="checkbox"
          aria-checked={isCompleted}
          aria-label={
            isCompleted
              ? `Mark "${task.title}" incomplete`
              : `Mark "${task.title}" complete`
          }
          onClick={handleToggle}
          className="pressable flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] md:h-8 md:w-8"
        >
          <span
            className={cn(
              'flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors duration-150 ease-[var(--ease-out)]',
              isCompleted
                ? 'border-accent bg-accent text-accent-fg'
                : 'border-border-strong bg-surface md:group-hover:border-accent'
            )}
          >
            <Check
              className={cn(
                'h-3.5 w-3.5 stroke-[2.5] transition-[transform,opacity] duration-150 ease-[var(--ease-out)] motion-reduce:transition-opacity',
                isCompleted
                  ? 'scale-100 opacity-100'
                  : 'scale-90 opacity-0'
              )}
              aria-hidden="true"
            />
          </span>
        </button>

        <div className="min-w-0 flex-1 pt-2.5 md:pt-1">
          <div className="flex items-start justify-between gap-2">
            <span
              dir="auto"
              className={cn(
                'min-w-0 flex-1 break-words [overflow-wrap:anywhere] text-[0.875rem] leading-[1.5] transition-colors duration-150',
                isCompleted ? 'text-ink-muted line-through' : 'text-ink'
              )}
            >
              {task.title.trim() || 'Untitled task'}
            </span>
          </div>

          {(showDueDate || isOverdue || hasDescription) && (
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem]">
              {(showDueDate || isOverdue) && (
                <span
                  className={cn(
                    'tabular-nums',
                    isOverdue ? 'font-medium text-danger' : 'text-ink-secondary'
                  )}
                >
                  {formatShortLocalDate(task.dueDate, today)}
                </span>
              )}

              {hasDescription && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  aria-expanded={expanded}
                  className="inline-flex min-h-[28px] items-center gap-1 rounded-[var(--radius-xs)] text-[0.8125rem] text-ink-secondary hover:text-ink"
                >
                  <ChevronDown
                    className={cn(
                      'h-3.5 w-3.5 transition-transform duration-150 ease-[var(--ease-out)] motion-reduce:transition-none',
                      expanded && 'rotate-180'
                    )}
                    aria-hidden="true"
                  />
                  <span>{expanded ? 'Hide details' : 'Details'}</span>
                </button>
              )}
            </div>
          )}

          <AnimatePresence initial={false}>
            {hasDescription && expanded && (
              <motion.p
                key="details"
                dir="auto"
                initial={{
                  opacity: 0,
                  transform: reduceMotion ? 'translateY(0px)' : 'translateY(-4px)',
                }}
                animate={{
                  opacity: 1,
                  transform: 'translateY(0px)',
                  transition: { duration: 0.16, ease: EASE_OUT },
                }}
                exit={{
                  opacity: 0,
                  transform: reduceMotion ? 'translateY(0px)' : 'translateY(-4px)',
                  transition: TRANSITION_UI_EXIT,
                }}
                className="mt-2 whitespace-pre-wrap break-words [overflow-wrap:anywhere] rounded-[var(--radius-sm)] bg-canvas px-3 py-2 text-[0.875rem] leading-[1.5] text-ink-secondary"
              >
                {task.description}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={handleDelete}
          aria-label={`Delete "${task.title}"`}
          className="pressable hover-surface inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-ink-muted transition-opacity duration-150 hover:text-danger md:h-8 md:w-8 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
