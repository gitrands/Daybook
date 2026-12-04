import { Dialog } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import type { NoteSection } from '../../types/models';

interface DeleteSectionDialogProps {
  section: NoteSection | null;
  noteCount: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteSectionDialog({
  section,
  noteCount,
  onCancel,
  onConfirm,
}: DeleteSectionDialogProps) {
  return (
    <Dialog.Root
      open={section !== null}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-scrim transition-opacity duration-200 data-[ending-style]:duration-150 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,400px)] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-md)] border border-hairline bg-surface p-6 text-ink shadow-xl transition-[transform,opacity] duration-200 ease-[var(--ease-out)] data-[ending-style]:duration-150 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[ending-style]:scale-100">
          <div className="flex items-start justify-between gap-3">
            <Dialog.Title className="min-w-0 break-words [overflow-wrap:anywhere] text-[1rem] font-semibold tracking-[-0.015em] text-ink">
              Delete "{section?.name}"?
            </Dialog.Title>
            <Dialog.Close
              aria-label="Cancel"
              className="pressable hover-surface inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-ink-secondary md:h-8 md:w-8"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Dialog.Close>
          </div>

          <Dialog.Description className="mt-2 text-[0.875rem] text-ink-secondary">
            This section contains {noteCount}{' '}
            {noteCount === 1 ? 'note' : 'notes'}. Deleting it will remove the
            section and all notes inside it.
          </Dialog.Description>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="pressable hover-surface min-h-[44px] rounded-[var(--radius-sm)] border border-hairline bg-surface px-4 text-[0.875rem] font-medium text-ink md:min-h-[36px]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="pressable min-h-[44px] rounded-[var(--radius-sm)] bg-danger px-4 text-[0.875rem] font-medium text-white hover:opacity-90 md:min-h-[36px]"
            >
              Delete section
            </button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
