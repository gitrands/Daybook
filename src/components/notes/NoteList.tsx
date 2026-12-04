import { Plus } from 'lucide-react';
import { cn } from '../../lib/cn';
import { formatShortLocalDate, isoTimestampToLocalDate } from '../../lib/dates';
import type { LocalDateString, Note } from '../../types/models';

interface NoteListProps {
  notes: readonly Note[];
  selectedNoteId: string | null;
  today: LocalDateString;
  onSelectNote: (noteId: string) => void;
  onCreateNote: () => void;
}

export function NoteList({
  notes,
  selectedNoteId,
  today,
  onSelectNote,
  onCreateNote,
}: NoteListProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="font-mono-label text-[0.8125rem] font-medium text-ink-secondary">
          {notes.length.toLocaleString()} {notes.length === 1 ? 'note' : 'notes'}
        </span>
        <button
          type="button"
          onClick={onCreateNote}
          className="pressable inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-accent px-4 text-[0.8125rem] font-semibold text-accent-fg shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] hover:bg-accent-hover md:min-h-[34px]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>New note</span>
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="rounded-[var(--radius-md)] border border-hairline bg-surface px-4 py-8 text-center">
          <p className="text-[0.875rem] text-ink-secondary">
            No notes in this section yet.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-hairline overflow-hidden rounded-[var(--radius-md)] border border-hairline bg-surface">
          {notes.map((note) => {
            const active = note.id === selectedNoteId;
            const updatedLocal = isoTimestampToLocalDate(note.updatedAt);
            const dateLabel = updatedLocal
              ? formatShortLocalDate(updatedLocal, today)
              : '';
            const preview = note.body.trim().split('\n')[0] ?? '';

            return (
              <button
                key={note.id}
                type="button"
                onClick={() => onSelectNote(note.id)}
                className={cn(
                  'pressable flex min-h-[56px] w-full flex-col items-start gap-0.5 px-3.5 py-2.5 text-left transition-colors duration-150',
                  active ? 'bg-accent-subtle' : 'hover-surface'
                )}
              >
                <div className="flex w-full items-baseline justify-between gap-2">
                  <span
                    dir="auto"
                    title={note.title.trim() || undefined}
                    className={cn(
                      'min-w-0 flex-1 truncate text-[0.875rem] font-semibold',
                      note.title.trim() ? 'text-ink' : 'text-ink-muted'
                    )}
                  >
                    {note.title.trim() || 'Untitled note'}
                  </span>
                  {dateLabel && (
                    <span className="shrink-0 text-[0.8125rem] text-ink-muted tabular-nums">
                      {dateLabel}
                    </span>
                  )}
                </div>
                {preview && (
                  <p dir="auto" className="w-full truncate text-[0.8125rem] text-ink-secondary">
                    {preview}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
