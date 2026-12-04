import {
  Calendar,
  CheckSquare,
  FileText,
  Home,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import { useMemo } from 'react';
import { NavLink, useLocation } from 'react-router';
import { useTodayDate } from '../../hooks/useTodayDate';
import { cn } from '../../lib/cn';
import { selectOverdueTasks, selectTodayTasks } from '../../store/selectors';
import { useDaybookStore } from '../../store/useDaybookStore';

interface DesktopSidebarProps {
  onOpenSettings: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/notes', label: 'Notes', icon: FileText, end: false },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare, end: false },
  { to: '/calendar', label: 'Calendar', icon: Calendar, end: false },
] as const;

function getActiveNavIndex(pathname: string): number {
  if (pathname.startsWith('/notes')) return 1;
  if (pathname.startsWith('/tasks')) return 2;
  if (pathname.startsWith('/calendar')) return 3;
  return 0;
}

export function DesktopSidebar({ onOpenSettings }: DesktopSidebarProps) {
  const { pathname } = useLocation();
  const activeIndex = getActiveNavIndex(pathname);
  const today = useTodayDate();
  const tasks = useDaybookStore((s) => s.tasks);
  const theme = useDaybookStore((s) => s.preferences.theme);
  const setTheme = useDaybookStore((s) => s.setTheme);

  const openTaskCount = useMemo(() => {
    const overdueCount = selectOverdueTasks(tasks, today).length;
    const todayRemaining = selectTodayTasks(tasks, today).filter(
      (t) => !t.completedAt
    ).length;
    return overdueCount + todayRemaining;
  }, [tasks, today]);

  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <aside
      aria-label="Primary navigation"
      className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:justify-between md:border-r md:border-hairline md:bg-canvas md:px-4 md:py-6"
    >
      <div>
        <div className="flex items-center justify-between px-2 pb-6">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-block h-3 w-3 rounded-full bg-accent ring-1 ring-black/15 dark:ring-white/15"
              aria-hidden="true"
            />
            <span className="text-[1.1875rem] font-bold tracking-[-0.03em] text-ink">
              Daybook
            </span>
          </div>
          <span className="font-mono-label text-[0.8125rem] text-ink-muted">
            {today.slice(5)}
          </span>
        </div>

        <nav className="relative space-y-1.5">
          {/* GPU-composited sliding active pill (42px row + 6px gap = 48px pitch) */}
          <div
            aria-hidden="true"
            style={{ transform: `translateY(${activeIndex * 48}px)` }}
            className="pointer-events-none absolute inset-x-0 top-0 h-[42px] rounded-full bg-accent shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none"
          />

          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'pressable relative z-10 flex h-[42px] items-center justify-between gap-2.5 rounded-full px-3.5 text-[0.875rem] font-semibold tracking-[-0.01em] transition-colors duration-150',
                  isActive
                    ? 'text-accent-fg'
                    : 'hover-surface text-ink-secondary hover:text-ink'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </span>
                  {to === '/tasks' && openTaskCount > 0 && (
                    <span
                      className={cn(
                        'font-mono-label rounded-full px-2 py-0.5 text-[0.8125rem] leading-none',
                        isActive
                          ? 'bg-black/10 text-accent-fg'
                          : 'bg-subtle text-ink-secondary'
                      )}
                    >
                      {openTaskCount.toLocaleString()}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-1.5 border-t border-hairline pt-4">
        <button
          type="button"
          onClick={toggleTheme}
          className="pressable hover-surface flex w-full items-center gap-2.5 rounded-full px-3.5 py-2 text-left text-[0.875rem] font-medium text-ink-secondary hover:text-ink"
        >
          {isDark ? (
            <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{isDark ? 'Light surface' : 'Dark surface'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="pressable hover-surface flex w-full items-center gap-2.5 rounded-full px-3.5 py-2 text-left text-[0.875rem] font-medium text-ink-secondary hover:text-ink"
        >
          <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}
