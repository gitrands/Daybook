import { AlignLeft, Check, ChevronDown, Pencil, Trash2 } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState, type KeyboardEvent } from 'react';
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
  const updateTask = useDaybookStore((s) => s.updateTask);
  const deleteTask = useDaybookStore((s) => s.deleteTask);
  const restoreTask = useDaybookStore((s) => s.restoreTask);
  const reduceMotion = useReducedMotion();

  const [expanded, setExpanded] = useState(false);
  const [editingDesc, setEditingDesc] = useState(false);
  const [descDraft, setDescDraft] = useState(task.description ?? '');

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

  const startEditingDescription = () => {
    setDescDraft(task.description ?? '');
    setExpanded(true);
    setEditingDesc(true);
  };

  const saveDescription = () => {
    updateTask(task.id, { description: descDraft });
    setEditingDesc(false);
    if (!descDraft.trim()) {
      setExpanded(false);
    }
  };

  const handleDescKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      saveDescription();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setEditingDesc(false);
      setDescDraft(task.description ?? '');
    }
  };

  return (
    <div className="group border-b border-hairline bg-surface last:border-b-0">
      <div className="flex items-start gap-1.5 py-2 md:gap-2 md:py-2.5">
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
              'flex h-[20px] w-[20px] items-center justify-center rounded-[7px] border transition-colors duration-150 ease-[var(--ease-out)]',
              isCompleted
                ? 'border-black/15 bg-accent text-accent-fg dark:border-accent'
                : 'border-border-strong bg-surface md:group-hover:border-ink'
            )}
          >
            <Check
              className={cn(
                'h-3.5 w-3.5 stroke-[2.75] transition-[transform,opacity] duration-150 ease-[var(--ease-out)] motion-reduce:transition-opacity',
                isCompleted ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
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
                'min-w-0 flex-1 break-words [overflow-wrap:anywhere] text-[0.875rem] font-medium leading-[1.5] transition-colors duration-150',
                isCompleted ? 'text-ink-muted line-through' : 'text-ink'
              )}
            >
              {task.title.trim() || 'Untitled task'}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem]">
            {(showDueDate || isOverdue) && (
              <span
                className={cn(
                  'font-mono-label',
                  isOverdue ? 'font-medium text-danger' : 'text-ink-secondary'
                )}
              >
                {formatShortLocalDate(task.dueDate, today)}
              </span>
            )}

            {hasDescription && !editingDesc && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="inline-flex min-h-[28px] items-center gap-1 rounded-full text-[0.8125rem] font-medium text-ink-secondary hover:text-ink"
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

            {!hasDescription && !editingDesc && (
              <button
                type="button"
                onClick={startEditingDescription}
                className="inline-flex min-h-[28px] items-center gap-1 rounded-full text-[0.8125rem] text-ink-muted transition-opacity duration-150 hover:text-ink md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
              >
                <AlignLeft className="h-3 w-3" aria-hidden="true" />
                <span>Add description</span>
              </button>
            )}
          </div>

          <AnimatePresence initial={false}>
            {(editingDesc || (hasDescription && expanded)) && (
              <motion.div
                key="details"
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
                className="mt-2 rounded-[var(--radius-sm)] border border-hairline bg-canvas p-3"
              >
                {editingDesc ? (
                  <div>
                    <textarea
                      dir="auto"
                      value={descDraft}
                      onChange={(e) => setDescDraft(e.target.value)}
                      onKeyDown={handleDescKeyDown}
                      placeholder="Add task details..."
                      aria-label="Edit task description"
                      rows={3}
                      autoFocus
                      className="w-full resize-y bg-transparent text-base leading-[1.5] text-ink placeholder:text-ink-muted focus:outline-none md:text-[0.875rem]"
                    />
                    <div className="mt-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDesc(false);
                          setDescDraft(task.description ?? '');
                        }}
                        className="pressable hover-surface min-h-[44px] rounded-full px-3.5 text-[0.8125rem] font-medium text-ink-secondary md:min-h-[32px]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={saveDescription}
                        className="pressable min-h-[44px] rounded-full bg-accent px-4 text-[0.8125rem] font-semibold text-accent-fg hover:bg-accent-hover md:min-h-[32px]"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-2">
                    <p
                      dir="auto"
                      className="min-w-0 flex-1 whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-[0.875rem] leading-[1.5] text-ink-secondary"
                    >
                      {task.description}
                    </p>
                    <button
                      type="button"
                      onClick={startEditingDescription}
                      aria-label="Edit description"
                      className="pressable hover-surface inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted hover:text-ink md:h-7 md:w-7"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={handleDelete}
          aria-label={`Delete "${task.title}"`}
          className="pressable hover-surface inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-muted transition-opacity duration-150 hover:text-danger md:h-8 md:w-8 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
