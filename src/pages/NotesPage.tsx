import { Menu } from '@base-ui/react/menu';
import { Select } from '@base-ui/react/select';
import { Check, ChevronDown, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { DeleteSectionDialog } from '../components/notes/DeleteSectionDialog';
import { NoteEditor } from '../components/notes/NoteEditor';
import { NoteList } from '../components/notes/NoteList';
import { SectionList } from '../components/notes/SectionList';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useTodayDate } from '../hooks/useTodayDate';
import { selectNotesBySection, selectOrderedSections } from '../store/selectors';
import { useDaybookStore } from '../store/useDaybookStore';
import type { Note, NoteSection } from '../types/models';

export function NotesPage() {
  const { sectionId: routeSectionId } = useParams<{ sectionId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const today = useTodayDate();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const sections = useDaybookStore((s) => s.sections);
  const notes = useDaybookStore((s) => s.notes);
  const addSection = useDaybookStore((s) => s.addSection);
  const renameSection = useDaybookStore((s) => s.renameSection);
  const deleteSection = useDaybookStore((s) => s.deleteSection);
  const restoreSection = useDaybookStore((s) => s.restoreSection);
  const addNote = useDaybookStore((s) => s.addNote);
  const deleteNote = useDaybookStore((s) => s.deleteNote);
  const restoreNote = useDaybookStore((s) => s.restoreNote);

  const orderedSections = useMemo(
    () => selectOrderedSections(sections),
    [sections]
  );

  const noteCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const note of notes) {
      counts[note.sectionId] = (counts[note.sectionId] ?? 0) + 1;
    }
    return counts;
  }, [notes]);

  const activeSection = useMemo(() => {
    if (routeSectionId) {
      const found = orderedSections.find((s) => s.id === routeSectionId);
      if (found) return found;
    }
    return orderedSections[0] ?? null;
  }, [orderedSections, routeSectionId]);

  useEffect(() => {
    if (routeSectionId && orderedSections.length > 0) {
      const exists = orderedSections.some((s) => s.id === routeSectionId);
      if (!exists) {
        navigate('/notes', { replace: true });
      }
    }
  }, [routeSectionId, orderedSections, navigate]);

  const sectionNotes = useMemo(
    () => (activeSection ? selectNotesBySection(notes, activeSection.id) : []),
    [notes, activeSection]
  );

  const queryNoteId = searchParams.get('noteId');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(queryNoteId);
  const [mobileEditing, setMobileEditing] = useState<boolean>(Boolean(queryNoteId));

  useEffect(() => {
    if (queryNoteId && sectionNotes.some((n) => n.id === queryNoteId)) {
      setSelectedNoteId(queryNoteId);
      setMobileEditing(true);
      setSearchParams({}, { replace: true });
    }
  }, [queryNoteId, sectionNotes, setSearchParams]);

  useEffect(() => {
    if (isDesktop) {
      const stillValid =
        selectedNoteId && sectionNotes.some((n) => n.id === selectedNoteId);
      if (!stillValid) {
        setSelectedNoteId(sectionNotes[0]?.id ?? null);
      }
    } else if (selectedNoteId && !sectionNotes.some((n) => n.id === selectedNoteId)) {
      setSelectedNoteId(null);
      setMobileEditing(false);
    }
  }, [isDesktop, selectedNoteId, sectionNotes]);

  const selectedNote = useMemo(
    () => sectionNotes.find((n) => n.id === selectedNoteId) ?? null,
    [sectionNotes, selectedNoteId]
  );

  const [firstSectionName, setFirstSectionName] = useState('');
  const [mobileAddingSection, setMobileAddingSection] = useState(false);
  const [mobileSectionDraft, setMobileSectionDraft] = useState('');
  const [mobileRenaming, setMobileRenaming] = useState(false);
  const [mobileRenameDraft, setMobileRenameDraft] = useState('');
  const [pendingDeleteSection, setPendingDeleteSection] = useState<NoteSection | null>(
    null
  );

  const handleSelectSection = (id: string) => {
    setMobileEditing(false);
    navigate(`/notes/${id}`);
  };

  const handleCreateSection = (name: string) => {
    const created = addSection(name);
    setMobileEditing(false);
    navigate(`/notes/${created.id}`);
  };

  const performDeleteSection = (section: NoteSection) => {
    const snapshot = deleteSection(section.id);
    if (!snapshot) return;
    if (routeSectionId === section.id) {
      navigate('/notes', { replace: true });
    }
    if (snapshot.notes.length === 0) {
      toast('Section deleted', {
        action: {
          label: 'Undo',
          onClick: () => restoreSection(snapshot),
        },
      });
    } else {
      toast('Section deleted');
    }
  };

  const handleRequestDeleteSection = (section: NoteSection) => {
    const count = noteCounts[section.id] ?? 0;
    if (count > 0) {
      setPendingDeleteSection(section);
    } else {
      performDeleteSection(section);
    }
  };

  const handleCreateNote = () => {
    if (!activeSection) return;
    const created = addNote({ sectionId: activeSection.id });
    setSelectedNoteId(created.id);
    setMobileEditing(true);
  };

  const handleDeleteNote = (note: Note) => {
    const removed = deleteNote(note.id);
    if (!removed) return;
    setMobileEditing(false);
    toast('Note deleted', {
      action: {
        label: 'Undo',
        onClick: () => {
          restoreNote(removed);
          setSelectedNoteId(removed.id);
        },
      },
    });
  };

  const handleCreateFirstSection = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = firstSectionName.trim();
    if (!trimmed) return;
    handleCreateSection(trimmed);
    setFirstSectionName('');
  };

  if (orderedSections.length === 0) {
    return (
      <div className="mx-auto w-full max-w-[880px] px-4 py-6 md:px-8 md:py-9">
        <h1 className="text-[1.75rem] font-bold tracking-[-0.03em] text-ink">
          Notes
        </h1>
        <div className="mt-6 rounded-[var(--radius-md)] border border-hairline bg-surface p-8 text-center">
          <p className="text-[0.875rem] font-medium text-ink">
            Create your first section to organize notes.
          </p>
          <form
            onSubmit={handleCreateFirstSection}
            className="mx-auto mt-4 flex max-w-sm items-center gap-2"
          >
            <input
              type="text"
              value={firstSectionName}
              onChange={(e) => setFirstSectionName(e.target.value)}
              placeholder="e.g., Work, Personal, Reading"
              aria-label="Section name"
              className="min-h-[44px] min-w-0 flex-1 rounded-full border border-hairline bg-canvas px-4 text-base text-ink placeholder:text-ink-muted focus:border-border-strong focus:outline-none md:min-h-[38px] md:text-[0.875rem]"
            />
            <button
              type="submit"
              disabled={!firstSectionName.trim()}
              className="pressable min-h-[44px] shrink-0 rounded-full bg-accent px-5 text-[0.875rem] font-semibold text-accent-fg shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-muted md:min-h-[38px]"
            >
              Create
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 py-6 md:px-8 md:py-9">
      <h1 className="text-[1.75rem] font-bold tracking-[-0.03em] text-ink">
        Notes
      </h1>

      {/* Mobile section controls */}
      {!isDesktop && activeSection && !mobileEditing && (
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-2">
            <Select.Root
              value={activeSection.id}
              onValueChange={(val) => {
                if (val) handleSelectSection(val);
              }}
            >
              <Select.Trigger
                aria-label="Choose notes section"
                className="pressable flex min-h-[44px] min-w-0 flex-1 items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-hairline bg-surface px-3 text-[0.875rem] font-medium text-ink"
              >
                <Select.Value className="min-w-0 flex-1 truncate text-left">
                  <span dir="auto" className="truncate">{activeSection.name}</span>
                </Select.Value>
                <Select.Icon>
                  <ChevronDown className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Positioner sideOffset={4} className="z-40">
                  <Select.Popup
                    style={{ transformOrigin: 'var(--transform-origin)' }}
                    className="min-w-[220px] rounded-[var(--radius-sm)] border border-hairline bg-surface p-1 text-ink shadow-xl transition-[transform,opacity] duration-150 ease-[var(--ease-out)] data-[ending-style]:duration-120 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[ending-style]:scale-100"
                  >
                    <Select.List>
                      {orderedSections.map((section) => (
                        <Select.Item
                          key={section.id}
                          value={section.id}
                          className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-xs)] px-3 text-[0.875rem] outline-none data-[highlighted]:bg-subtle"
                        >
                          <Select.ItemText className="truncate">
                            {section.name}
                          </Select.ItemText>
                          <Select.ItemIndicator>
                            <Check className="h-4 w-4 text-accent" aria-hidden="true" />
                          </Select.ItemIndicator>
                        </Select.Item>
                      ))}
                    </Select.List>
                  </Select.Popup>
                </Select.Positioner>
              </Select.Portal>
            </Select.Root>

            <button
              type="button"
              onClick={() => setMobileAddingSection((p) => !p)}
              aria-label="New section"
              className="pressable hover-surface inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-hairline bg-surface text-ink-secondary"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
            </button>

            <Menu.Root>
              <Menu.Trigger
                aria-label="Section options"
                className="pressable hover-surface inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-hairline bg-surface text-ink-secondary"
              >
                <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
              </Menu.Trigger>
              <Menu.Portal>
                <Menu.Positioner sideOffset={4} align="end" className="z-40">
                  <Menu.Popup
                    style={{ transformOrigin: 'var(--transform-origin)' }}
                    className="min-w-[160px] rounded-[var(--radius-sm)] border border-hairline bg-surface p-1 text-ink shadow-xl transition-[transform,opacity] duration-150 ease-[var(--ease-out)] data-[ending-style]:duration-120 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[ending-style]:scale-100"
                  >
                    <Menu.Item
                      onClick={() => {
                        setMobileRenameDraft(activeSection.name);
                        setMobileRenaming(true);
                      }}
                      className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-xs)] px-3 text-[0.875rem] outline-none data-[highlighted]:bg-subtle"
                    >
                      <Pencil className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
                      Rename section
                    </Menu.Item>
                    <Menu.Item
                      onClick={() => handleRequestDeleteSection(activeSection)}
                      className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-xs)] px-3 text-[0.875rem] text-danger outline-none data-[highlighted]:bg-danger-subtle"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Delete section
                    </Menu.Item>
                  </Menu.Popup>
                </Menu.Positioner>
              </Menu.Portal>
            </Menu.Root>
          </div>

          {mobileAddingSection && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!mobileSectionDraft.trim()) return;
                handleCreateSection(mobileSectionDraft);
                setMobileSectionDraft('');
                setMobileAddingSection(false);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={mobileSectionDraft}
                onChange={(e) => setMobileSectionDraft(e.target.value)}
                placeholder="New section name..."
                aria-label="New section name"
                autoFocus
                className="min-h-[44px] min-w-0 flex-1 rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3 text-base text-ink focus:outline-none"
              />
              <button
                type="submit"
                className="pressable min-h-[44px] rounded-[var(--radius-sm)] bg-accent px-4 text-[0.875rem] font-medium text-accent-fg"
              >
                Add
              </button>
            </form>
          )}

          {mobileRenaming && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (mobileRenameDraft.trim()) {
                  renameSection(activeSection.id, mobileRenameDraft);
                }
                setMobileRenaming(false);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={mobileRenameDraft}
                onChange={(e) => setMobileRenameDraft(e.target.value)}
                aria-label="Rename section"
                autoFocus
                className="min-h-[44px] min-w-0 flex-1 rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3 text-base text-ink focus:outline-none"
              />
              <button
                type="submit"
                className="pressable min-h-[44px] rounded-[var(--radius-sm)] bg-accent px-4 text-[0.875rem] font-medium text-accent-fg"
              >
                Save
              </button>
            </form>
          )}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-[200px_260px_minmax(0,1fr)]">
        {/* Desktop sections sidebar */}
        <div className="hidden md:block">
          <SectionList
            sections={orderedSections}
            noteCounts={noteCounts}
            activeSectionId={activeSection?.id ?? null}
            onSelectSection={handleSelectSection}
            onCreateSection={handleCreateSection}
            onRenameSection={renameSection}
            onRequestDeleteSection={handleRequestDeleteSection}
          />
        </div>

        {/* Notes list (hidden on mobile while editing a note) */}
        {(isDesktop || !mobileEditing) && activeSection && (
          <div className="min-w-0">
            <NoteList
              notes={sectionNotes}
              selectedNoteId={selectedNote?.id ?? null}
              today={today}
              onSelectNote={(id) => {
                setSelectedNoteId(id);
                setMobileEditing(true);
              }}
              onCreateNote={handleCreateNote}
            />
          </div>
        )}

        {/* Note editor */}
        {(isDesktop || mobileEditing) && activeSection && (
          <div className="min-w-0">
            {selectedNote ? (
              <NoteEditor
                note={selectedNote}
                sectionName={activeSection.name}
                today={today}
                onBack={isDesktop ? undefined : () => setMobileEditing(false)}
                onDelete={handleDeleteNote}
              />
            ) : (
              <div className="flex min-h-[280px] items-center justify-center rounded-[var(--radius-md)] border border-hairline bg-surface p-6 text-center">
                <p className="text-[0.875rem] text-ink-muted">
                  Select a note or create a new one to start writing.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <DeleteSectionDialog
        section={pendingDeleteSection}
        noteCount={
          pendingDeleteSection ? noteCounts[pendingDeleteSection.id] ?? 0 : 0
        }
        onCancel={() => setPendingDeleteSection(null)}
        onConfirm={() => {
          if (pendingDeleteSection) {
            performDeleteSection(pendingDeleteSection);
            setPendingDeleteSection(null);
          }
        }}
      />
    </div>
  );
}
