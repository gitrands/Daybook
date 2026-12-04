import { Dialog } from '@base-ui/react/dialog';
import { Download, Upload, X } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';
import { cn } from '../../lib/cn';
import { getTodayLocalDate } from '../../lib/dates';
import { buildWorstCaseSnapshot } from '../../lib/devWorstCase';
import {
  createEmptyDaybookData,
  exportDaybookJson,
  parseImportedDaybookJson,
} from '../../storage/daybookStorage';
import { useDaybookStore } from '../../store/useDaybookStore';
import type { DaybookPersistedData, ThemePreference } from '../../types/models';

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const preferences = useDaybookStore((s) => s.preferences);
  const setTheme = useDaybookStore((s) => s.setTheme);
  const setWeekStartsOn = useDaybookStore((s) => s.setWeekStartsOn);
  const replaceAllData = useDaybookStore((s) => s.replaceAllData);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<{
    filename: string;
    data: DaybookPersistedData;
  } | null>(null);

  const handleExport = () => {
    const state = useDaybookStore.getState();
    const json = exportDaybookJson({
      tasks: state.tasks,
      sections: state.sections,
      notes: state.notes,
      dayNotes: state.dayNotes,
      preferences: state.preferences,
    });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `daybook-backup-${getTodayLocalDate()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast.success('Backup exported');
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseImportedDaybookJson(text);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setPendingImport({ filename: file.name, data: result.data });
    } catch {
      toast.error('Could not read the selected file.');
    }
  };

  const confirmImport = () => {
    if (!pendingImport) return;
    replaceAllData(pendingImport.data);
    setPendingImport(null);
    onOpenChange(false);
    toast.success('Backup imported');
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setPendingImport(null);
        onOpenChange(nextOpen);
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-scrim transition-opacity duration-200 data-[ending-style]:duration-150 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,440px)] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-md)] border border-hairline bg-surface p-6 text-ink shadow-xl transition-[transform,opacity] duration-200 ease-[var(--ease-out)] data-[ending-style]:duration-150 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[ending-style]:scale-100">
          <div className="flex items-center justify-between gap-4">
            <Dialog.Title className="text-[1rem] font-semibold tracking-[-0.015em] text-ink">
              Settings
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close settings"
              className="pressable hover-surface inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] text-ink-secondary md:h-9 md:w-9"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Dialog.Close>
          </div>

          <Dialog.Description className="mt-1 text-[0.8125rem] text-ink-secondary">
            All data stays in your browser. Export a JSON backup anytime.
          </Dialog.Description>

          <div className="mt-6 space-y-5">
            <div>
              <span className="block text-[0.8125rem] font-medium text-ink-secondary">
                Appearance
              </span>
              <div
                role="radiogroup"
                aria-label="Appearance"
                className="mt-2 grid grid-cols-3 gap-1 rounded-[var(--radius-sm)] border border-hairline bg-canvas p-1"
              >
                {THEME_OPTIONS.map((option) => {
                  const active = preferences.theme === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setTheme(option.value)}
                      className={cn(
                        'pressable min-h-[44px] rounded-[var(--radius-xs)] px-3 text-[0.875rem] font-medium transition-colors duration-150 md:min-h-[34px]',
                        active
                          ? 'bg-surface text-ink shadow-xs'
                          : 'text-ink-secondary hover:text-ink'
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-[0.8125rem] font-medium text-ink-secondary">
                Week starts on
              </span>
              <div
                role="radiogroup"
                aria-label="Week starts on"
                className="mt-2 grid grid-cols-2 gap-1 rounded-[var(--radius-sm)] border border-hairline bg-canvas p-1"
              >
                {[
                  { value: 0 as const, label: 'Sunday' },
                  { value: 1 as const, label: 'Monday' },
                ].map((option) => {
                  const active = preferences.weekStartsOn === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setWeekStartsOn(option.value)}
                      className={cn(
                        'pressable min-h-[44px] rounded-[var(--radius-xs)] px-3 text-[0.875rem] font-medium transition-colors duration-150 md:min-h-[34px]',
                        active
                          ? 'bg-surface text-ink shadow-xs'
                          : 'text-ink-secondary hover:text-ink'
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-hairline pt-5">
              <span className="block text-[0.8125rem] font-medium text-ink-secondary">
                Data backup
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="pressable hover-surface inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-hairline bg-surface px-3 text-[0.875rem] font-medium text-ink md:min-h-[38px]"
                >
                  <Download className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="pressable hover-surface inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-hairline bg-surface px-3 text-[0.875rem] font-medium text-ink md:min-h-[38px]"
                >
                  <Upload className="h-4 w-4 text-ink-secondary" aria-hidden="true" />
                  Import JSON
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleFileChange}
                  className="sr-only"
                  aria-label="Import Daybook backup JSON file"
                />
              </div>

              {pendingImport && (
                <div className="mt-3 rounded-[var(--radius-sm)] border border-hairline bg-canvas p-3 text-[0.8125rem]">
                  <p className="break-words [overflow-wrap:anywhere] font-medium text-ink">
                    Replace current data with {pendingImport.filename}?
                  </p>
                  <p className="mt-1 text-ink-secondary tabular-nums">
                    {pendingImport.data.tasks.length.toLocaleString()}{' '}
                    {pendingImport.data.tasks.length === 1 ? 'task' : 'tasks'},{' '}
                    {pendingImport.data.notes.length.toLocaleString()}{' '}
                    {pendingImport.data.notes.length === 1 ? 'note' : 'notes'},{' '}
                    {pendingImport.data.dayNotes.length.toLocaleString()}{' '}
                    {pendingImport.data.dayNotes.length === 1 ? 'day note' : 'day notes'}
                  </p>
                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setPendingImport(null)}
                      className="pressable hover-surface min-h-[44px] rounded-[var(--radius-xs)] px-3 text-[0.875rem] font-medium text-ink-secondary md:min-h-[34px]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={confirmImport}
                      className="pressable min-h-[44px] rounded-[var(--radius-xs)] bg-accent px-3 text-[0.875rem] font-medium text-accent-fg hover:bg-accent-hover md:min-h-[34px]"
                    >
                      Replace data
                    </button>
                  </div>
                </div>
              )}
            </div>

            {import.meta.env.DEV && (
              <div className="border-t border-hairline pt-4">
                <span className="block text-[0.8125rem] font-medium text-ink-secondary">
                  Dev stress fixtures
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      replaceAllData(buildWorstCaseSnapshot(preferences, 500));
                      onOpenChange(false);
                      toast('Loaded 500-task worst-case fixture');
                    }}
                    className="pressable hover-surface min-h-[44px] rounded-[var(--radius-sm)] border border-hairline bg-surface px-3 text-[0.8125rem] font-medium text-ink md:min-h-[34px]"
                  >
                    Load 500 + worst case
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      replaceAllData({
                        ...createEmptyDaybookData(),
                        preferences,
                      });
                      onOpenChange(false);
                      toast('Cleared all data');
                    }}
                    className="pressable hover-surface min-h-[44px] rounded-[var(--radius-sm)] border border-hairline bg-surface px-3 text-[0.8125rem] font-medium text-danger md:min-h-[34px]"
                  >
                    Reset empty
                  </button>
                </div>
              </div>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
