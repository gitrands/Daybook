import { Calendar, CheckSquare, FileText, Home } from 'lucide-react';
import { NavLink, useLocation } from 'react-router';
import { cn } from '../../lib/cn';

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

export function MobileBottomNav() {
  const { pathname } = useLocation();
  const activeIndex = getActiveNavIndex(pathname);

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-surface/95 backdrop-blur-md md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="px-2 py-1.5">
        <div className="relative grid grid-cols-4">
          {/* GPU-composited sliding active pill */}
          <div
            aria-hidden="true"
            style={{ transform: `translateX(${activeIndex * 100}%)` }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/4 rounded-2xl bg-accent shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)] transition-transform duration-200 ease-[var(--ease-out)] motion-reduce:transition-none"
          />

          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'pressable relative z-10 flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1 text-[0.8125rem] font-semibold tracking-[-0.01em] transition-colors duration-150',
                  isActive ? 'text-accent-fg' : 'text-ink-secondary'
                )
              }
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
