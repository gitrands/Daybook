import { Menu } from '@base-ui/react/menu';
import { MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { cn } from '../../lib/cn';
import type { NoteSection } from '../../types/models';

interface SectionListProps {
  sections: readonly NoteSection[];
  noteCounts: Record<string, number>;
  activeSectionId: string | null;
  onSelectSection: (sectionId: string) => void;
  onCreateSection: (name: string) => void;
  onRenameSection: (id: string, name: string) => void;
  onRequestDeleteSection: (section: NoteSection) => void;
}

export function SectionList({
  sections,
  noteCounts,
  activeSectionId,
  onSelectSection,
  onCreateSection,
  onRenameSection,
  onRequestDeleteSection,
}: SectionListProps) {
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onCreateSection(trimmed);
    setNewName('');
    setCreating(false);
  };

  const commitRename = (id: string) => {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      onRenameSection(id, trimmed);
    }
    setRenamingId(null);
  };

  return (
    <div className="flex flex-col">
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <h2 className="text-[0.8125rem] font-medium text-ink-secondary">
          Sections
        </h2>
        <button
          type="button"
          onClick={() => setCreating((prev) => !prev)}
          aria-label="New section"
          className="pressable hover-surface inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-xs)] text-ink-secondary hover:text-ink"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {creating && (
        <form onSubmit={handleCreate} className="mb-2 px-1">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setCreating(false);
                setNewName('');
              }
            }}
            placeholder="Section name..."
            aria-label="New section name"
            autoFocus
            className="min-h-[36px] w-full rounded-[var(--radius-sm)] border border-border-strong bg-surface px-2.5 text-base text-ink placeholder:text-ink-muted focus:outline-none md:text-[0.875rem]"
          />
        </form>
      )}

      <div className="space-y-0.5">
        {sections.map((section) => {
          const active = section.id === activeSectionId;
          const count = noteCounts[section.id] ?? 0;

          if (renamingId === section.id) {
            return (
              <form
                key={section.id}
                onSubmit={(e) => {
                  e.preventDefault();
                  commitRename(section.id);
                }}
                className="px-1 py-0.5"
              >
                <input
                  type="text"
                  value={renameDraft}
                  onChange={(e) => setRenameDraft(e.target.value)}
                  onBlur={() => commitRename(section.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.preventDefault();
                      setRenamingId(null);
                    }
                  }}
                  aria-label={`Rename section ${section.name}`}
                  autoFocus
                  className="min-h-[36px] w-full rounded-[var(--radius-sm)] border border-border-strong bg-surface px-2.5 text-base text-ink focus:outline-none md:text-[0.875rem]"
                />
              </form>
            );
          }

          return (
            <div
              key={section.id}
              className={cn(
                'group flex items-center gap-1 rounded-full pr-1.5 transition-colors duration-150',
                active
                  ? 'bg-accent text-accent-fg shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]'
                  : 'hover-surface text-ink-secondary hover:text-ink'
              )}
            >
              <button
                type="button"
                onClick={() => onSelectSection(section.id)}
                className="flex min-h-[38px] min-w-0 flex-1 items-center justify-between gap-2 px-3.5 py-1.5 text-left text-[0.875rem] font-semibold"
              >
                <span dir="auto" className="min-w-0 truncate">{section.name}</span>
                <span
                  className={cn(
                    'font-mono-label shrink-0 text-[0.8125rem]',
                    active ? 'text-accent-fg/75' : 'text-ink-muted'
                  )}
                >
                  {count.toLocaleString()}
                </span>
              </button>

              <Menu.Root>
                <Menu.Trigger
                  aria-label={`Actions for section ${section.name}`}
                  className="pressable inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-xs)] text-ink-muted hover:text-ink md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 data-[popup-open]:opacity-100"
                >
                  <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                </Menu.Trigger>
                <Menu.Portal>
                  <Menu.Positioner sideOffset={4} align="end" className="z-40">
                    <Menu.Popup
                      style={{ transformOrigin: 'var(--transform-origin)' }}
                      className="min-w-[144px] rounded-[var(--radius-sm)] border border-hairline bg-surface p-1 text-ink shadow-lg transition-[transform,opacity] duration-150 ease-[var(--ease-out)] data-[ending-style]:duration-120 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[ending-style]:scale-100"
                    >
                      <Menu.Item
                        onClick={() => {
                          setRenameDraft(section.name);
                          setRenamingId(section.id);
                        }}
                        className="flex min-h-[36px] cursor-pointer items-center gap-2 rounded-[var(--radius-xs)] px-2.5 text-[0.875rem] text-ink outline-none data-[highlighted]:bg-subtle"
                      >
                        <Pencil className="h-3.5 w-3.5 text-ink-secondary" aria-hidden="true" />
                        Rename
                      </Menu.Item>
                      <Menu.Item
                        onClick={() => onRequestDeleteSection(section)}
                        className="flex min-h-[36px] cursor-pointer items-center gap-2 rounded-[var(--radius-xs)] px-2.5 text-[0.875rem] text-danger outline-none data-[highlighted]:bg-danger-subtle"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </Menu.Item>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>
            </div>
          );
        })}
      </div>
    </div>
  );
}
