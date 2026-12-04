import {
  Calendar,
  CheckSquare,
  FileText,
  Home,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import { NavLink } from 'react-router';
import { cn } from '../../lib/cn';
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

export function DesktopSidebar({ onOpenSettings }: DesktopSidebarProps) {
  const theme = useDaybookStore((s) => s.preferences.theme);
  const setTheme = useDaybookStore((s) => s.setTheme);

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
      className="hidden md:flex md:w-56 md:shrink-0 md:flex-col md:justify-between md:border-r md:border-hairline md:bg-canvas md:px-3 md:py-5"
    >
      <div>
        <div className="px-3 pb-5">
          <span className="text-[1.125rem] font-semibold tracking-[-0.02em] text-ink">
            Daybook
          </span>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'pressable flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-[0.875rem] font-medium transition-colors duration-150',
                  isActive
                    ? 'bg-accent-subtle text-accent'
                    : 'hover-surface text-ink-secondary hover:text-ink'
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-1 border-t border-hairline pt-3">
        <button
          type="button"
          onClick={toggleTheme}
          className="pressable hover-surface flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-left text-[0.875rem] font-medium text-ink-secondary hover:text-ink"
        >
          {isDark ? (
            <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{isDark ? 'Light mode' : 'Dark mode'}</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="pressable hover-surface flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-left text-[0.875rem] font-medium text-ink-secondary hover:text-ink"
        >
          <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}
