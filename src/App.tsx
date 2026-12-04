import { MotionConfig } from 'motion/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { Toaster } from 'sonner';
import { AppShell } from './components/layout/AppShell';
import { ThemeSync } from './components/layout/ThemeSync';
import { TRANSITION_UI_ENTER } from './lib/motion';
import { CalendarPage } from './pages/CalendarPage';
import { HomePage } from './pages/HomePage';
import { NotesPage } from './pages/NotesPage';
import { TasksPage } from './pages/TasksPage';
import { useDaybookStore } from './store/useDaybookStore';

export function App() {
  const theme = useDaybookStore((s) => s.preferences.theme);

  return (
    <MotionConfig reducedMotion="user" transition={TRANSITION_UI_ENTER}>
      <BrowserRouter>
        <ThemeSync />
        <Toaster
          theme={theme}
          position="bottom-right"
          duration={4500}
          visibleToasts={3}
          toastOptions={{
            classNames: {
              toast:
                'border border-hairline bg-surface text-ink shadow-lg rounded-[var(--radius-sm)]',
              description: 'text-ink-secondary',
              actionButton:
                'bg-accent text-accent-fg hover:bg-accent-hover rounded-[var(--radius-xs)] font-medium',
            },
          }}
        />
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/notes" element={<NotesPage />} />
            <Route path="/notes/:sectionId" element={<NotesPage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/calendar/:date" element={<CalendarPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
