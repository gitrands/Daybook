import { ArrowLeft, Trash2 } from 'lucide-react';
import { formatShortLocalDate, isoTimestampToLocalDate } from '../../lib/dates';
import { useDaybookStore } from '../../store/useDaybookStore';
import type { LocalDateString, Note } from '../../types/models';

interface NoteEditorProps {
  note: Note;
  sectionName: string;
  today: LocalDateString;
  onBack?: () => void;
  onDelete: (note: Note) => void;
}

export function NoteEditor({
  note,
  sectionName,
  today,
  onBack,
  onDelete,
}: NoteEditorProps) {
  const updateNote = useDaybookStore((s) => s.updateNote);
  const updatedLocal = isoTimestampToLocalDate(note.updatedAt);

  return (
    <div className="flex h-full flex-col rounded-[var(--radius-md)] border border-hairline bg-surface p-4 md:p-6">
      <div className="flex items-center justify-between gap-3 border-b border-hairline pb-3">
        <div className="flex min-w-0 items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label={`Back to ${sectionName}`}
              className="pressable hover-surface inline-flex h-11 items-center gap-1 rounded-[var(--radius-sm)] px-2 text-[0.875rem] font-medium text-ink-secondary md:hidden"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="max-w-[140px] truncate">{sectionName}</span>
            </button>
          )}
          <span className="hidden truncate text-[0.8125rem] text-ink-secondary md:inline">
            {sectionName}
          </span>
          {updatedLocal && (
            <span className="text-[0.8125rem] text-ink-muted tabular-nums">
              {formatShortLocalDate(updatedLocal, today)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onDelete(note)}
          aria-label="Delete note"
          className="pressable hover-surface inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-ink-secondary hover:text-danger md:h-9 md:w-9"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 flex flex-1 flex-col max-w-[65ch]">
        <input
          type="text"
          dir="auto"
          value={note.title}
          onChange={(e) => updateNote(note.id, { title: e.target.value })}
          placeholder="Note title"
          aria-label="Note title"
          className="w-full bg-transparent text-[1.125rem] font-semibold tracking-[-0.015em] text-ink placeholder:text-ink-muted focus:outline-none"
        />

        <textarea
          dir="auto"
          value={note.body}
          onChange={(e) => updateNote(note.id, { body: e.target.value })}
          placeholder="Write freely..."
          aria-label="Note body"
          className="mt-3 min-h-[280px] w-full flex-1 resize-y bg-transparent text-base leading-[1.6] text-ink placeholder:text-ink-muted focus:outline-none md:min-h-[380px] md:text-[0.875rem]"
        />
      </div>
    </div>
  );
}
