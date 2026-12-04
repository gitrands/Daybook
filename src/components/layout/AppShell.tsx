import { Settings } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useReducedMotion,
} from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import { useLocation, useOutlet } from 'react-router';
import { EASE_OUT } from '../../lib/motion';
import { DesktopSidebar } from './DesktopSidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { SettingsDialog } from './SettingsDialog';

const TAB_ORDER: Record<string, number> = {
  home: 0,
  notes: 1,
  tasks: 2,
  calendar: 3,
};

function getTopTabKey(pathname: string): 'home' | 'notes' | 'tasks' | 'calendar' {
  if (pathname.startsWith('/notes')) return 'notes';
  if (pathname.startsWith('/tasks')) return 'tasks';
  if (pathname.startsWith('/calendar')) return 'calendar';
  return 'home';
}

const tabVariants = {
  enter: ({
    direction,
    reduceMotion,
  }: {
    direction: number;
    reduceMotion: boolean;
  }) => ({
    opacity: 0,
    transform: reduceMotion ? 'translateX(0px)' : `translateX(${direction * 20}px)`,
  }),
  center: {
    opacity: 1,
    transform: 'translateX(0px)',
  },
  exit: ({
    direction,
    reduceMotion,
  }: {
    direction: number;
    reduceMotion: boolean;
  }) => ({
    opacity: 0,
    transform: reduceMotion ? 'translateX(0px)' : `translateX(${direction * -20}px)`,
  }),
};

/** Keeps an exiting tab's route element frozen during its exit transition while allowing live sub-route updates while active. */
function TabStage({ outlet }: { outlet: ReactNode }) {
  const isPresent = useIsPresent();
  const frozenRef = useRef<ReactNode>(outlet);
  if (isPresent) {
    frozenRef.current = outlet;
  }
  return <>{frozenRef.current}</>;
}

export function AppShell() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const reduceMotion = Boolean(useReducedMotion());

  const topTabKey = getTopTabKey(pathname);
  const currentTabIndex = TAB_ORDER[topTabKey] ?? 0;

  const prevTabRef = useRef({ key: topTabKey, index: currentTabIndex });
  const directionRef = useRef(1);

  if (prevTabRef.current.key !== topTabKey) {
    directionRef.current = currentTabIndex >= prevTabRef.current.index ? 1 : -1;
    prevTabRef.current = { key: topTabKey, index: currentTabIndex };
  }

  const transitionCustom = {
    direction: directionRef.current,
    reduceMotion,
  };

  return (
    <div className="flex min-h-dvh w-full bg-canvas text-ink">
      <DesktopSidebar onOpenSettings={() => setSettingsOpen(true)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="sticky top-0 z-20 flex items-center justify-between border-b border-hairline bg-canvas/95 px-4 py-2 backdrop-blur-md md:hidden"
          style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}
        >
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full bg-accent ring-1 ring-black/15 dark:ring-white/15"
              aria-hidden="true"
            />
            <span className="text-[1.125rem] font-bold tracking-[-0.03em] text-ink">
              Daybook
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open settings"
            className="pressable inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface text-ink-secondary"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <main className="min-w-0 flex-1 overflow-x-clip pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
          <AnimatePresence mode="popLayout" initial={false} custom={transitionCustom}>
            <motion.div
              key={topTabKey}
              custom={transitionCustom}
              variants={tabVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: 0.2,
                ease: EASE_OUT,
              }}
            >
              <TabStage outlet={outlet} />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <MobileBottomNav />
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}
