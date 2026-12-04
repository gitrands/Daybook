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

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'rounded-[var(--radius-md)] border border-hairline bg-surface transition-colors duration-150 focus-within:border-border-strong',
        compact ? 'p-2' : 'p-2.5'
      )}
    >
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          enterKeyHint="done"
          className="min-h-[44px] min-w-0 flex-1 bg-transparent px-2 text-base text-ink placeholder:text-ink-muted focus:outline-none md:min-h-[36px] md:text-[0.875rem]"
        />

        <button
          type="button"
          onClick={() => setShowDescription((prev) => !prev)}
          aria-expanded={showDescription}
          aria-label={showDescription ? 'Hide description' : 'Add description'}
          title={showDescription ? 'Hide description' : 'Add description'}
          className={cn(
            'pressable hover-surface inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] transition-colors duration-150 md:h-9 md:w-9',
            showDescription ? 'bg-accent-subtle text-accent' : 'text-ink-secondary'
          )}
        >
          <AlignLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          ref={submitButtonRef}
          type="submit"
          disabled={!title.trim()}
          aria-label="Add task"
          className={cn(
            'pressable inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] px-3.5 text-[0.875rem] font-medium transition-colors duration-150 md:h-9',
            title.trim()
              ? 'bg-accent text-accent-fg hover:bg-accent-hover'
              : 'cursor-not-allowed bg-subtle text-ink-muted'
          )}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>

      {showDescription && (
        <div className="mt-2 border-t border-hairline pt-2">
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional details..."
            aria-label="Task description"
            rows={2}
            className="w-full resize-y bg-transparent px-2 py-1 text-base text-ink-secondary placeholder:text-ink-muted focus:outline-none md:text-[0.875rem]"
          />
        </div>
      )}
    </form>
  );
}
