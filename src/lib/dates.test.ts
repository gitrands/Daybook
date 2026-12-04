import { describe, expect, it } from 'vitest';
import {
  addDaysLocal,
  compareLocalDates,
  formatDayPanelHeading,
  formatLocalDate,
  formatMonthYear,
  formatShortLocalDate,
  getMonthGridDates,
  getWeekdayLabels,
  isValidLocalDate,
  isoTimestampToLocalDate,
  parseLocalDate,
  parseYearMonth,
  shiftMonth,
} from './dates';

describe('dates (local-date-only helpers)', () => {
  it('parses valid YYYY-MM-DD as local midnight without UTC drift', () => {
    const d = parseLocalDate('2026-12-04');
    expect(d).not.toBeNull();
    expect(d!.getFullYear()).toBe(2026);
    expect(d!.getMonth()).toBe(11);
    expect(d!.getDate()).toBe(4);
    expect(d!.getHours()).toBe(0);
    expect(formatLocalDate(d!)).toBe('2026-12-04');
  });

  it('rejects malformed or impossible calendar dates', () => {
    expect(parseLocalDate('')).toBeNull();
    expect(parseLocalDate('2026-12-4')).toBeNull();
    expect(parseLocalDate('2026-02-29')).toBeNull(); // 2026 is not a leap year
    expect(parseLocalDate('2026-02-30')).toBeNull();
    expect(parseLocalDate('2026-13-01')).toBeNull();
    expect(parseLocalDate('2024-02-29')).not.toBeNull(); // 2024 is a leap year
    expect(isValidLocalDate('2026-04-31')).toBe(false);
    expect(isValidLocalDate('2026-04-30')).toBe(true);
  });

  it('converts ISO timestamps into the local calendar date', () => {
    const sample = new Date(2026, 11, 4, 23, 55, 0); // Dec 4 local 23:55
    expect(isoTimestampToLocalDate(sample.toISOString())).toBe('2026-12-04');
    expect(isoTimestampToLocalDate('not-an-iso')).toBeNull();
  });

  it('adds days and compares local dates accurately', () => {
    expect(addDaysLocal('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysLocal('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDaysLocal('2024-03-01', -1)).toBe('2024-02-29');
    expect(compareLocalDates('2026-12-03', '2026-12-04')).toBe(-1);
    expect(compareLocalDates('2026-12-04', '2026-12-04')).toBe(0);
    expect(compareLocalDates('2026-12-05', '2026-12-04')).toBe(1);
  });

  it('shifts months across year boundaries and parses YYYY-MM', () => {
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, monthIndex: 0 });
    expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, monthIndex: 11 });
    expect(formatMonthYear(2026, 11)).toBe('December 2026');
    expect(parseYearMonth('2026-02', '2026-12-04')).toEqual({
      year: 2026,
      monthIndex: 1,
    });
    expect(parseYearMonth('bad', '2026-12-04')).toEqual({
      year: 2026,
      monthIndex: 11,
    });
  });

  it('generates full week-aligned calendar grid dates for Sunday or Monday start', () => {
    // Dec 2026: Dec 1 is Tuesday, Dec 31 is Thursday
    const sunGrid = getMonthGridDates(2026, 11, 0);
    expect(sunGrid.length).toBe(35);
    expect(sunGrid[0]).toBe('2026-11-29'); // Sunday
    expect(sunGrid[sunGrid.length - 1]).toBe('2027-01-02'); // Saturday

    const monGrid = getMonthGridDates(2026, 11, 1);
    expect(monGrid.length).toBe(35);
    expect(monGrid[0]).toBe('2026-11-30'); // Monday
    expect(monGrid[monGrid.length - 1]).toBe('2027-01-03'); // Sunday

    expect(getWeekdayLabels(0)[0]).toBe('Sun');
    expect(getWeekdayLabels(1)[0]).toBe('Mon');
  });

  it('formats short and day-panel labels cleanly', () => {
    expect(formatShortLocalDate('2026-12-04', '2026-12-04')).toBe('Today');
    expect(formatShortLocalDate('2026-12-03', '2026-12-04')).toBe('Yesterday');
    expect(formatShortLocalDate('2026-12-05', '2026-12-04')).toBe('Tomorrow');
    expect(formatShortLocalDate('2026-12-10', '2026-12-04')).toBe('Dec 10');
    expect(formatShortLocalDate('2025-12-10', '2026-12-04')).toBe('Dec 10, 2025');

    expect(formatDayPanelHeading('2026-12-04', '2026-12-04')).toEqual({
      primary: 'Friday, Dec 4, 2026',
      relative: 'Today',
    });
  });
});
