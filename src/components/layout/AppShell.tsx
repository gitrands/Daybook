import { Settings } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { TRANSITION_TAB } from '../../lib/motion';
import { DesktopSidebar } from './DesktopSidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { SettingsDialog } from './SettingsDialog';

function getTopTabKey(pathname: string): string {
  if (pathname.startsWith('/notes')) return 'notes';
  if (pathname.startsWith('/tasks')) return 'tasks';
  if (pathname.startsWith('/calendar')) return 'calendar';
  return 'home';
}

export function AppShell() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();
  const topTabKey = getTopTabKey(pathname);

  return (
    <div className="flex min-h-dvh w-full bg-canvas text-ink">
      <DesktopSidebar onOpenSettings={() => setSettingsOpen(true)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="sticky top-0 z-20 flex items-center justify-between border-b border-hairline bg-canvas/95 px-4 py-2 backdrop-blur-md md:hidden"
          style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}
        >
          <span className="text-[1.125rem] font-semibold tracking-[-0.02em] text-ink">
            Daybook
          </span>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open settings"
            className="pressable inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-sm)] text-ink-secondary"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <main className="min-w-0 flex-1 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
          <motion.div
            key={topTabKey}
            initial={{
              opacity: 0,
              transform: reduceMotion ? 'translateY(0px)' : 'translateY(4px)',
            }}
            animate={{
              opacity: 1,
              transform: 'translateY(0px)',
            }}
            transition={TRANSITION_TAB}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      <MobileBottomNav />
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}
