import { Calendar, CheckSquare, FileText, Home } from 'lucide-react';
import { NavLink } from 'react-router';
import { cn } from '../../lib/cn';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/notes', label: 'Notes', icon: FileText, end: false },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare, end: false },
  { to: '/calendar', label: 'Calendar', icon: Calendar, end: false },
] as const;

export function MobileBottomNav() {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-surface/95 backdrop-blur-md md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid grid-cols-4">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'pressable flex min-h-[52px] flex-col items-center justify-center gap-0.5 px-2 py-1.5 text-[0.8125rem] font-medium transition-colors duration-150',
                isActive ? 'text-accent' : 'text-ink-secondary'
              )
            }
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
