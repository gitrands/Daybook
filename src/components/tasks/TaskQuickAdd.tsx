import { AlignLeft, Plus } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { cn } from '../../lib/cn';
import { markNextTaskAddSource } from '../../lib/motion';
import { useDaybookStore } from '../../store/useDaybookStore';
import type { LocalDateString } from '../../types/models';

interface TaskQuickAddProps {
  dueDate: LocalDateString;
  placeholder?: string;
  compact?: boolean;
  onAdded?: () => void;
}

export function TaskQuickAdd({
  dueDate,
  placeholder = 'Add a task...',
  compact = false,
  onAdded,
}: TaskQuickAddProps) {
  const addTask = useDaybookStore((s) => s.addTask);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showDescription, setShowDescription] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    const nativeEvt = event.nativeEvent as SubmitEvent | undefined;
    const viaPointerButton =
      Boolean(nativeEvt?.submitter) &&
      nativeEvt?.submitter === submitButtonRef.current;
    markNextTaskAddSource(!viaPointerButton);

    addTask({
      title: trimmed,
      description: showDescription ? description : undefined,
      dueDate,
    });

    setTitle('');
    setDescription('');
    setShowDescription(false);
    onAdded?.();
    inputRef.current?.focus();
  };

  const toggleDescription = () => {
    setShowDescription((prev) => {
      const next = !prev;
      if (next) {
        requestAnimationFrame(() => descRef.current?.focus());
      }
      return next;
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'rounded-[var(--radius-md)] border border-hairline bg-surface transition-colors duration-150 focus-within:border-border-strong',
        compact ? 'p-2.5' : 'p-3'
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          enterKeyHint="done"
          className="min-h-[44px] min-w-[160px] flex-1 bg-transparent px-2 text-base font-medium text-ink placeholder:text-ink-muted focus:outline-none md:min-h-[38px] md:text-[0.875rem]"
        />

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={toggleDescription}
            aria-expanded={showDescription}
            aria-label={showDescription ? 'Hide description field' : 'Add description'}
            className={cn(
              'pressable hover-surface inline-flex h-11 items-center gap-1.5 rounded-full border px-3 text-[0.8125rem] font-medium transition-colors duration-150 md:h-9',
              showDescription
                ? 'border-border-strong bg-subtle text-ink'
                : 'border-hairline bg-canvas text-ink-secondary'
            )}
          >
            <AlignLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Description</span>
          </button>

          <button
            ref={submitButtonRef}
            type="submit"
            disabled={!title.trim()}
            aria-label="Add task"
            className={cn(
              'pressable inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-4 text-[0.875rem] font-semibold transition-colors duration-150 md:h-9',
              title.trim()
                ? 'bg-accent text-accent-fg shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] hover:bg-accent-hover'
                : 'cursor-not-allowed bg-subtle text-ink-muted'
            )}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {showDescription && (
        <div className="mt-2.5 border-t border-hairline pt-2.5">
          <textarea
            ref={descRef}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional description or context..."
            aria-label="Task description"
            rows={2}
            className="w-full resize-y bg-transparent px-2 py-1 text-base text-ink-secondary placeholder:text-ink-muted focus:outline-none md:text-[0.875rem]"
          />
        </div>
      )}
    </form>
  );
}
