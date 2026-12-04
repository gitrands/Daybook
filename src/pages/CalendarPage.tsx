import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { DayPanel } from '../components/calendar/DayPanel';
import { MonthGrid } from '../components/calendar/MonthGrid';
import { MonthYearPicker } from '../components/calendar/MonthYearPicker';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useTodayDate } from '../hooks/useTodayDate';
import {
  formatYearMonthKey,
  getMonthGridDates,
  isValidLocalDate,
  parseLocalDate,
  parseYearMonth,
  shiftMonth,
} from '../lib/dates';
import { TRANSITION_MONTH } from '../lib/motion';
import { selectMonthActivityMap } from '../store/selectors';
import { useDaybookStore } from '../store/useDaybookStore';
import type { LocalDateString } from '../types/models';

interface MonthMotionState {
  direction: -1 | 1;
  animate: boolean;
}

const monthVariants = {
  enter: ({ direction, animate }: MonthMotionState) => ({
    opacity: animate ? 0 : 1,
    transform: animate ? `translateX(${direction * 14}px)` : 'translateX(0px)',
  }),
  center: {
    opacity: 1,
    transform: 'translateX(0px)',
  },
  exit: ({ direction, animate }: MonthMotionState) => ({
    opacity: animate ? 0 : 1,
    transform: animate ? `translateX(${direction * -14}px)` : 'translateX(0px)',
  }),
};

export function CalendarPage() {
  const { date: dateParam } = useParams<{ date?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const today = useTodayDate();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const reduceMotion = useReducedMotion();

  const tasks = useDaybookStore((s) => s.tasks);
  const dayNotes = useDaybookStore((s) => s.dayNotes);
  const weekStartsOn = useDaybookStore((s) => s.preferences.weekStartsOn);

  const selectedDate: LocalDateString | null =
    dateParam && isValidLocalDate(dateParam) ? dateParam : null;

  useEffect(() => {
    if (dateParam && !isValidLocalDate(dateParam)) {
      toast.error(`Invalid calendar date: ${dateParam}`);
      navigate('/calendar', { replace: true });
    }
  }, [dateParam, navigate]);

  const initialView = useMemo(() => {
    if (selectedDate) {
      const parsed = parseLocalDate(selectedDate);
      if (parsed) {
        return { year: parsed.getFullYear(), monthIndex: parsed.getMonth() };
      }
    }
    return parseYearMonth(searchParams.get('month'), today);
  }, [selectedDate, searchParams, today]);

  const [viewMonth, setViewMonth] = useState(initialView);
  const [monthMotion, setMonthMotion] = useState<MonthMotionState>({
    direction: 1,
    animate: false,
  });

  useEffect(() => {
    if (selectedDate) {
      const parsed = parseLocalDate(selectedDate);
      if (parsed) {
        setViewMonth({ year: parsed.getFullYear(), monthIndex: parsed.getMonth() });
      }
    }
  }, [selectedDate]);

  const visibleDates = useMemo(
    () => getMonthGridDates(viewMonth.year, viewMonth.monthIndex, weekStartsOn),
    [viewMonth.year, viewMonth.monthIndex, weekStartsOn]
  );

  const activityMap = useMemo(
    () => selectMonthActivityMap(tasks, dayNotes, visibleDates),
    [tasks, dayNotes, visibleDates]
  );

  const updateViewedMonth = (
    year: number,
    monthIndex: number,
    animate: boolean
  ) => {
    const currentTotal = viewMonth.year * 12 + viewMonth.monthIndex;
    const nextTotal = year * 12 + monthIndex;
    const direction: -1 | 1 = nextTotal >= currentTotal ? 1 : -1;

    setMonthMotion({ direction, animate: animate && !reduceMotion });
    setViewMonth({ year, monthIndex });
    if (!selectedDate) {
      setSearchParams(
        { month: formatYearMonthKey(year, monthIndex) },
        { replace: true }
      );
    }
  };

  const handleShiftMonth = (delta: number) => {
    const next = shiftMonth(viewMonth.year, viewMonth.monthIndex, delta);
    updateViewedMonth(next.year, next.monthIndex, true);
  };

  const handleSelectDate = (date: LocalDateString) => {
    navigate(`/calendar/${date}`);
  };

  const handleClosePanel = () => {
    navigate(
      `/calendar?month=${formatYearMonthKey(viewMonth.year, viewMonth.monthIndex)}`
    );
  };

  const handleJumpToday = () => {
    navigate(`/calendar/${today}`);
  };

  const monthKey = formatYearMonthKey(viewMonth.year, viewMonth.monthIndex);

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-6 md:px-8 md:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[1.5rem] font-semibold tracking-[-0.025em] text-ink">
          Calendar
        </h1>

        <div className="flex items-center gap-1.5">
          <MonthYearPicker
            year={viewMonth.year}
            monthIndex={viewMonth.monthIndex}
            onSelectMonthYear={(y, m) => updateViewedMonth(y, m, true)}
            onJumpToday={handleJumpToday}
          />

          <button
            type="button"
            onClick={handleJumpToday}
            className="pressable hover-surface min-h-[44px] rounded-[var(--radius-sm)] border border-hairline bg-surface px-3 text-[0.8125rem] font-medium text-ink md:min-h-[36px]"
          >
            Today
          </button>

          <button
            type="button"
            aria-label="Previous month"
            onClick={() => handleShiftMonth(-1)}
            className="pressable hover-surface inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] border border-hairline bg-surface text-ink-secondary md:h-9 md:w-9"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label="Next month"
            onClick={() => handleShiftMonth(1)}
            className="pressable hover-surface inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] border border-hairline bg-surface text-ink-secondary md:h-9 md:w-9"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-6 md:flex-row md:items-start">
        <div className="min-w-0 flex-1 overflow-x-clip">
          <AnimatePresence mode="popLayout" initial={false} custom={monthMotion}>
            <motion.div
              key={monthKey}
              custom={monthMotion}
              variants={monthVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={monthMotion.animate ? TRANSITION_MONTH : { duration: 0 }}
            >
              <MonthGrid
                year={viewMonth.year}
                monthIndex={viewMonth.monthIndex}
                weekStartsOn={weekStartsOn}
                today={today}
                selectedDate={selectedDate}
                activityMap={activityMap}
                onSelectDate={handleSelectDate}
                onRequestMonthChange={(y, m) => updateViewedMonth(y, m, false)}
              />
            </motion.div>
          </AnimatePresence>

          <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[0.8125rem] text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
              Tasks
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-dot-note" aria-hidden="true" />
              Day notes
            </span>
          </div>
        </div>

        {isDesktop ? (
          <AnimatePresence mode="popLayout" initial={false}>
            {selectedDate && (
              <DayPanel
                key="desktop-day-panel"
                date={selectedDate}
                today={today}
                onClose={handleClosePanel}
              />
            )}
          </AnimatePresence>
        ) : (
          <DayPanel
            date={selectedDate}
            today={today}
            onClose={handleClosePanel}
          />
        )}
      </div>
    </div>
  );
}
