import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import type { LocalDateString } from '../types/models';

const LOCAL_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Format a local Date object into 'YYYY-MM-DD' using local calendar components. */
export function formatLocalDate(date: Date): LocalDateString {
  return format(date, 'yyyy-MM-dd');
}

/** Return today's local calendar date as 'YYYY-MM-DD'. */
export function getTodayLocalDate(now: Date = new Date()): LocalDateString {
  return formatLocalDate(now);
}

/**
 * Parse a 'YYYY-MM-DD' string into a local-midnight Date object.
 * Never delegates to `new Date(string)` (which treats date-only strings as UTC).
 * Returns null for malformed or impossible calendar dates (e.g., '2026-02-30').
 */
export function parseLocalDate(dateStr: string): Date | null {
  if (!LOCAL_DATE_RE.test(dateStr)) {
    return null;
  }
  const parts = dateStr.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return null;
  }

  const parsed = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

/** Validate whether a string is a real 'YYYY-MM-DD' calendar date. */
export function isValidLocalDate(dateStr: string): dateStr is LocalDateString {
  return parseLocalDate(dateStr) !== null;
}

/**
 * Convert an ISO 8601 timestamp (e.g., `completedAt`) into the user's local 'YYYY-MM-DD' date.
 * Returns null if the timestamp is invalid.
 */
export function isoTimestampToLocalDate(iso: string): LocalDateString | null {
  if (!iso || LOCAL_DATE_RE.test(iso)) {
    return isValidLocalDate(iso) ? iso : null;
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return formatLocalDate(date);
}

/** Chronological comparison for 'YYYY-MM-DD' strings. */
export function compareLocalDates(a: LocalDateString, b: LocalDateString): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/** Add a signed number of days to a local 'YYYY-MM-DD' date. */
export function addDaysLocal(dateStr: LocalDateString, amount: number): LocalDateString {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) {
    throw new Error(`Invalid local date string: ${dateStr}`);
  }
  return formatLocalDate(addDays(parsed, amount));
}

/** Shift a (year, monthIndex 0-11) pair by `amount` months cleanly. */
export function shiftMonth(
  year: number,
  monthIndex: number,
  amount: number
): { year: number; monthIndex: number } {
  const base = new Date(year, monthIndex, 1);
  const shifted = addMonths(base, amount);
  return { year: shifted.getFullYear(), monthIndex: shifted.getMonth() };
}

/** Parse 'YYYY-MM' query param or fallback to the given local date's month. */
export function parseYearMonth(
  ym: string | null | undefined,
  fallbackDate: LocalDateString
): { year: number; monthIndex: number } {
  if (ym && /^\d{4}-\d{2}$/.test(ym)) {
    const [yStr, mStr] = ym.split('-');
    const y = Number(yStr);
    const m = Number(mStr);
    if (Number.isInteger(y) && Number.isInteger(m) && m >= 1 && m <= 12) {
      return { year: y, monthIndex: m - 1 };
    }
  }
  const parsed = parseLocalDate(fallbackDate) ?? new Date();
  return { year: parsed.getFullYear(), monthIndex: parsed.getMonth() };
}

/** Format a (year, monthIndex) pair into 'YYYY-MM'. */
export function formatYearMonthKey(year: number, monthIndex: number): string {
  return `${String(year).padStart(4, '0')}-${String(monthIndex + 1).padStart(2, '0')}`;
}

/**
 * Generate the full week-aligned grid of local 'YYYY-MM-DD' dates for a month view.
 * Covers complete rows from week start through week end (typically 35 or 42 cells).
 */
export function getMonthGridDates(
  year: number,
  monthIndex: number,
  weekStartsOn: 0 | 1 = 0
): LocalDateString[] {
  const firstDay = startOfMonth(new Date(year, monthIndex, 1));
  const lastDay = endOfMonth(firstDay);
  const gridStart = startOfWeek(firstDay, { weekStartsOn });
  const gridEnd = endOfWeek(lastDay, { weekStartsOn });
  return eachDayOfInterval({ start: gridStart, end: gridEnd }).map(formatLocalDate);
}

/** Format a month header like "December 2026". */
export function formatMonthYear(year: number, monthIndex: number): string {
  return format(new Date(year, monthIndex, 1), 'MMMM yyyy');
}

/** Return short weekday labels starting at Sunday (0) or Monday (1). */
export function getWeekdayLabels(weekStartsOn: 0 | 1 = 0): string[] {
  const sundayFirst = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  if (weekStartsOn === 0) return sundayFirst;
  return [...sundayFirst.slice(1), sundayFirst[0]!];
}

/** Format a 'YYYY-MM-DD' date for compact display (e.g., "Dec 4" or "Dec 4, 2025"). */
export function formatShortLocalDate(
  dateStr: LocalDateString,
  todayStr: LocalDateString
): string {
  if (dateStr === todayStr) return 'Today';
  if (dateStr === addDaysLocal(todayStr, -1)) return 'Yesterday';
  if (dateStr === addDaysLocal(todayStr, 1)) return 'Tomorrow';

  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;

  const todayParsed = parseLocalDate(todayStr);
  const sameYear = todayParsed ? parsed.getFullYear() === todayParsed.getFullYear() : true;
  return format(parsed, sameYear ? 'MMM d' : 'MMM d, yyyy');
}

/** Format a full Day Panel heading plus optional relative badge text ("Today", "Yesterday", "Tomorrow"). */
export function formatDayPanelHeading(
  dateStr: LocalDateString,
  todayStr: LocalDateString
): { primary: string; relative?: string } {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return { primary: dateStr };

  const primary = format(parsed, 'EEEE, MMM d, yyyy');
  if (dateStr === todayStr) return { primary, relative: 'Today' };
  if (dateStr === addDaysLocal(todayStr, -1)) return { primary, relative: 'Yesterday' };
  if (dateStr === addDaysLocal(todayStr, 1)) return { primary, relative: 'Tomorrow' };
  return { primary };
}
