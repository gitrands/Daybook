import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { cn } from '../../lib/cn';
import {
  addDaysLocal,
  formatYearMonthKey,
  getMonthGridDates,
  getWeekdayLabels,
  parseLocalDate,
} from '../../lib/dates';
import type { DayActivity } from '../../store/selectors';
import type { LocalDateString } from '../../types/models';

interface MonthGridProps {
  year: number;
  monthIndex: number;
  weekStartsOn: 0 | 1;
  today: LocalDateString;
  selectedDate: LocalDateString | null;
  activityMap: Record<LocalDateString, DayActivity>;
  onSelectDate: (date: LocalDateString) => void;
  onRequestMonthChange?: (year: number, monthIndex: number) => void;
  compact?: boolean;
}

export function MonthGrid({
  year,
  monthIndex,
  weekStartsOn,
  today,
  selectedDate,
  activityMap,
  onSelectDate,
  onRequestMonthChange,
  compact = false,
}: MonthGridProps) {
  const currentMonthKey = formatYearMonthKey(year, monthIndex);
  const gridDates = useMemo(
    () => getMonthGridDates(year, monthIndex, weekStartsOn),
    [year, monthIndex, weekStartsOn]
  );
  const weekdays = useMemo(() => getWeekdayLabels(weekStartsOn), [weekStartsOn]);

  const initialFocusDate = useMemo(() => {
    if (selectedDate && gridDates.includes(selectedDate)) return selectedDate;
    if (gridDates.includes(today)) return today;
    return `${currentMonthKey}-01`;
  }, [selectedDate, gridDates, today, currentMonthKey]);

  const [focusedDate, setFocusedDate] = useState<LocalDateString>(initialFocusDate);
  const shouldFocusButtonRef = useRef(false);
  const cellRefs = useRef<Map<LocalDateString, HTMLButtonElement>>(new Map());

  useEffect(() => {
    if (!gridDates.includes(focusedDate)) {
      setFocusedDate(initialFocusDate);
    }
  }, [gridDates, focusedDate, initialFocusDate]);

  useEffect(() => {
    if (shouldFocusButtonRef.current) {
      shouldFocusButtonRef.current = false;
      cellRefs.current.get(focusedDate)?.focus();
    }
  }, [focusedDate, gridDates]);

  const moveFocusToDate = (nextDate: LocalDateString) => {
    shouldFocusButtonRef.current = true;
    setFocusedDate(nextDate);

    const parsed = parseLocalDate(nextDate);
    if (parsed && onRequestMonthChange) {
      const nextYear = parsed.getFullYear();
      const nextMonth = parsed.getMonth();
      if (nextYear !== year || nextMonth !== monthIndex) {
        onRequestMonthChange(nextYear, nextMonth);
      }
    }
  };

  const handleCellKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    date: LocalDateString,
    cellIndex: number
  ) => {
    let deltaDays: number | null = null;

    switch (event.key) {
      case 'ArrowLeft':
        deltaDays = -1;
        break;
      case 'ArrowRight':
        deltaDays = 1;
        break;
      case 'ArrowUp':
        deltaDays = -7;
        break;
      case 'ArrowDown':
        deltaDays = 7;
        break;
      case 'Home': {
        const offsetFromWeekStart = cellIndex % 7;
        deltaDays = -offsetFromWeekStart;
        break;
      }
      case 'End': {
        const offsetFromWeekStart = cellIndex % 7;
        deltaDays = 6 - offsetFromWeekStart;
        break;
      }
      case 'PageUp': {
        event.preventDefault();
        if (onRequestMonthChange) {
          const parsed = parseLocalDate(date);
          if (parsed) {
            const target = new Date(
              parsed.getFullYear(),
              parsed.getMonth() - 1,
              parsed.getDate()
            );
            const clampedDay = Math.min(
              parsed.getDate(),
              new Date(year, monthIndex, 0).getDate()
            );
            const nextY = monthIndex === 0 ? year - 1 : year;
            const nextM = monthIndex === 0 ? 11 : monthIndex - 1;
            const nextDateStr = `${formatYearMonthKey(nextY, nextM)}-${String(
              Math.min(clampedDay, target.getDate() || clampedDay)
            ).padStart(2, '0')}`;
            moveFocusToDate(nextDateStr);
          }
        }
        return;
      }
      case 'PageDown': {
        event.preventDefault();
        if (onRequestMonthChange) {
          const nextY = monthIndex === 11 ? year + 1 : year;
          const nextM = monthIndex === 11 ? 0 : monthIndex + 1;
          const daysInNext = new Date(nextY, nextM + 1, 0).getDate();
          const currentDay = Number(date.slice(8, 10));
          const nextDateStr = `${formatYearMonthKey(nextY, nextM)}-${String(
            Math.min(currentDay, daysInNext)
          ).padStart(2, '0')}`;
          moveFocusToDate(nextDateStr);
        }
        return;
      }
      default:
        return;
    }

    if (deltaDays !== null) {
      event.preventDefault();
      moveFocusToDate(addDaysLocal(date, deltaDays));
    }
  };

  return (
    <div
      role="grid"
      aria-label="Calendar month"
      className={cn(
        'select-none rounded-[var(--radius-md)] border border-hairline bg-surface',
        compact ? 'p-2.5' : 'overflow-hidden'
      )}
    >
      <div
        role="row"
        className={cn(
          'grid grid-cols-7',
          compact ? 'mb-1.5' : 'border-b border-hairline bg-canvas/70'
        )}
      >
        {weekdays.map((day) => (
          <div
            key={day}
            role="columnheader"
            className={cn(
              'font-mono-label text-center text-[0.8125rem] font-medium text-ink-secondary',
              compact ? 'py-1' : 'py-2.5'
            )}
          >
            {compact ? day.slice(0, 2) : day}
          </div>
        ))}
      </div>

      <div
        className={cn(
          'grid grid-cols-7',
          compact ? 'gap-0.5' : 'divide-x divide-y divide-hairline border-t-0'
        )}
      >
        {gridDates.map((date, idx) => {
          const inCurrentMonth = date.startsWith(currentMonthKey);
          const isToday = date === today;
          const isSelected = date === selectedDate;
          const activity = activityMap[date];
          const dayNumber = Number(date.slice(8, 10));
          const isFocusable = date === focusedDate;

          const hasIncomplete = (activity?.incompleteDueCount ?? 0) > 0;
          const hasAnyTask = activity?.hasAnyTask ?? false;
          const hasDayNote = activity?.hasDayNote ?? false;

          return (
            <button
              key={date}
              ref={(el) => {
                if (el) cellRefs.current.set(date, el);
                else cellRefs.current.delete(date);
              }}
              type="button"
              role="gridcell"
              tabIndex={isFocusable ? 0 : -1}
              aria-selected={isSelected}
              aria-current={isToday ? 'date' : undefined}
              aria-label={`${date}${
                activity?.dueCount
                  ? `, ${activity.dueCount.toLocaleString()} ${
                      activity.dueCount === 1 ? 'task' : 'tasks'
                    } due`
                  : ''
              }${
                activity?.dayNoteCount
                  ? `, ${activity.dayNoteCount.toLocaleString()} ${
                      activity.dayNoteCount === 1 ? 'day note' : 'day notes'
                    }`
                  : ''
              }`}
              onClick={() => {
                setFocusedDate(date);
                onSelectDate(date);
              }}
              onKeyDown={(e) => handleCellKeyDown(e, date, idx)}
              className={cn(
                'pressable relative flex flex-col items-center justify-between transition-colors duration-150 focus-visible:z-10',
                compact
                  ? 'min-h-[44px] rounded-[var(--radius-xs)] px-1 py-1.5'
                  : 'min-h-[56px] p-1.5 text-left md:min-h-[86px] md:items-start md:p-2.5',
                !inCurrentMonth && (compact ? 'text-ink-muted' : 'bg-muted-bg/70 text-ink-muted'),
                inCurrentMonth && 'text-ink',
                isSelected
                  ? 'bg-accent-subtle ring-2 ring-inset ring-ink dark:ring-accent'
                  : 'hover-surface'
              )}
            >
              <span
                className={cn(
                  'inline-flex h-7 w-7 items-center justify-center rounded-full text-[0.875rem] tabular-nums',
                  isToday && 'bg-accent font-bold text-accent-fg shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)]',
                  !isToday && isSelected && 'font-bold text-ink',
                  !isToday && !isSelected && inCurrentMonth && 'font-semibold'
                )}
              >
                {dayNumber}
              </span>

              <div
                className={cn(
                  'flex items-center gap-1',
                  compact ? 'h-1.5' : 'mt-1 h-2 md:mt-auto'
                )}
                aria-hidden="true"
              >
                {hasAnyTask && (
                  <span
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      hasIncomplete ? 'bg-dot-task' : 'bg-ink-muted'
                    )}
                  />
                )}
                {hasDayNote && (
                  <span className="h-1.5 w-1.5 rounded-full bg-dot-note" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
