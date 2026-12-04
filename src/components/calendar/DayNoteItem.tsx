import { Pencil, Trash2 } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';
import { toast } from 'sonner';
import { useDaybookStore } from '../../store/useDaybookStore';
import type { DayNote } from '../../types/models';

interface DayNoteItemProps {
  dayNote: DayNote;
}

export function DayNoteItem({ dayNote }: DayNoteItemProps) {
  const updateDayNote = useDaybookStore((s) => s.updateDayNote);
  const deleteDayNote = useDaybookStore((s) => s.deleteDayNote);
  const restoreDayNote = useDaybookStore((s) => s.restoreDayNote);

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(dayNote.title ?? '');
  const [body, setBody] = useState(dayNote.body);

  const startEdit = () => {
    setTitle(dayNote.title ?? '');
    setBody(dayNote.body);
    setEditing(true);
  };

  const handleSave = () => {
    const trimmedBody = body.trim();
    const trimmedTitle = title.trim();
    if (!trimmedBody && !trimmedTitle) {
      return;
    }
    updateDayNote(dayNote.id, {
      title: trimmedTitle || undefined,
      body: body,
    });
    setEditing(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setEditing(false);
    }
  };

  const handleDelete = () => {
    const removed = deleteDayNote(dayNote.id);
    if (!removed) return;
    toast('Day note deleted', {
      action: {
        label: 'Undo',
        onClick: () => restoreDayNote(removed),
      },
    });
  };

  if (editing) {
    return (
      <div className="rounded-[var(--radius-sm)] border border-border-strong bg-surface p-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (optional)"
          aria-label="Day note title"
          className="w-full bg-transparent text-base font-medium text-ink placeholder:text-ink-muted focus:outline-none md:text-[0.875rem]"
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a day note..."
          aria-label="Day note body"
          rows={3}
          autoFocus
          className="mt-2 w-full resize-y border-t border-hairline bg-transparent pt-2 text-base text-ink placeholder:text-ink-muted focus:outline-none md:text-[0.875rem]"
        />
        <div className="mt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="pressable hover-surface min-h-[44px] rounded-[var(--radius-xs)] px-3 text-[0.8125rem] font-medium text-ink-secondary md:min-h-[32px]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!body.trim() && !title.trim()}
            onClick={handleSave}
            className="pressable min-h-[44px] rounded-[var(--radius-xs)] bg-accent px-3 text-[0.8125rem] font-medium text-accent-fg hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-muted md:min-h-[32px]"
          >
            Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="group rounded-[var(--radius-sm)] border border-hairline bg-surface p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          {dayNote.title && (
            <h4
              dir="auto"
              className="break-words [overflow-wrap:anywhere] text-[0.875rem] font-semibold text-ink"
            >
              {dayNote.title}
            </h4>
          )}
          {dayNote.body.trim().length > 0 && (
            <p
              dir="auto"
              className="mt-0.5 whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-[0.875rem] leading-[1.5] text-ink-secondary"
            >
              {dayNote.body}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={startEdit}
            aria-label="Edit day note"
            className="pressable hover-surface inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-xs)] text-ink-muted hover:text-ink md:h-8 md:w-8 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleDelete}
            aria-label="Delete day note"
            className="pressable hover-surface inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-xs)] text-ink-muted hover:text-danger md:h-8 md:w-8 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
