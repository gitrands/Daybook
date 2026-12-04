import { Popover } from '@base-ui/react/popover';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '../../lib/cn';
import { formatMonthYear } from '../../lib/dates';

interface MonthYearPickerProps {
  year: number;
  monthIndex: number;
  onSelectMonthYear: (year: number, monthIndex: number) => void;
  onJumpToday: () => void;
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function MonthYearPicker({
  year,
  monthIndex,
  onSelectMonthYear,
  onJumpToday,
}: MonthYearPickerProps) {
  const [open, setOpen] = useState(false);
  const [draftYear, setDraftYear] = useState(year);

  useEffect(() => {
    if (open) {
      setDraftYear(year);
    }
  }, [open, year]);

  const handleSelectMonth = (idx: number) => {
    onSelectMonthYear(draftYear, idx);
    setOpen(false);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={`Choose month and year, currently ${formatMonthYear(year, monthIndex)}`}
        className="pressable hover-surface inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-hairline bg-surface px-4 text-[0.9375rem] font-semibold tracking-[-0.02em] text-ink md:min-h-[36px]"
      >
        <span className="tabular-nums">{formatMonthYear(year, monthIndex)}</span>
        <ChevronDown
          className={cn(
            'h-4 w-4 text-ink-secondary transition-transform duration-150 ease-[var(--ease-out)] motion-reduce:transition-none',
            open && 'rotate-180'
          )}
          aria-hidden="true"
        />
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="start" className="z-40">
          <Popover.Popup
            style={{ transformOrigin: 'var(--transform-origin)' }}
            className="w-[272px] rounded-[var(--radius-md)] border border-hairline bg-surface p-3 text-ink shadow-xl transition-[transform,opacity] duration-150 ease-[var(--ease-out)] data-[ending-style]:duration-120 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[ending-style]:scale-100"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5">
              <button
                type="button"
                aria-label="Previous year"
                onClick={() => setDraftYear((y) => y - 1)}
                className="pressable hover-surface inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] text-ink-secondary md:h-8 md:w-8"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <input
                type="number"
                aria-label="Year"
                value={draftYear}
                min={1900}
                max={2200}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (Number.isInteger(val) && val >= 1 && val <= 9999) {
                    setDraftYear(val);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    onSelectMonthYear(draftYear, monthIndex);
                    setOpen(false);
                  }
                }}
                className="w-20 rounded-[var(--radius-xs)] border border-hairline bg-canvas px-2 py-1 text-center text-[0.875rem] font-semibold text-ink tabular-nums focus:border-border-strong focus:outline-none"
              />

              <button
                type="button"
                aria-label="Next year"
                onClick={() => setDraftYear((y) => y + 1)}
                className="pressable hover-surface inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] text-ink-secondary md:h-8 md:w-8"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5" role="grid" aria-label="Months">
              {MONTHS.map((label, idx) => {
                const isSelected = draftYear === year && idx === monthIndex;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => handleSelectMonth(idx)}
                    className={cn(
                      'pressable min-h-[44px] rounded-full px-2 text-[0.875rem] font-semibold transition-colors duration-150 md:min-h-[34px]',
                      isSelected
                        ? 'bg-accent text-accent-fg shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]'
                        : 'hover-surface text-ink-secondary hover:text-ink'
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 border-t border-hairline pt-2">
              <button
                type="button"
                onClick={() => {
                  onJumpToday();
                  setOpen(false);
                }}
                className="pressable hover-surface flex min-h-[44px] w-full items-center justify-center rounded-full bg-canvas text-[0.8125rem] font-semibold text-ink md:min-h-[32px]"
              >
                Jump to today
              </button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
