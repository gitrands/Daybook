import { useEffect } from 'react';
import { useDaybookStore } from '../../store/useDaybookStore';

/** Synchronizes the user's theme preference to `<html>` and `<meta name="theme-color">`. */
export function ThemeSync() {
  const theme = useDaybookStore((s) => s.preferences.theme);

  useEffect(() => {
    const root = document.documentElement;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const isDark =
        theme === 'dark' || (theme === 'system' && mql.matches);
      root.classList.toggle('dark', isDark);

      const bgColor = isDark ? '#0e0f0e' : '#f0f0f0';
      const metas = document.querySelectorAll('meta[name="theme-color"]');
      metas.forEach((meta) => {
        if (theme === 'system') {
          const media = meta.getAttribute('media');
          if (media?.includes('dark')) {
            meta.setAttribute('content', '#0e0f0e');
          } else if (media?.includes('light')) {
            meta.setAttribute('content', '#f0f0f0');
          }
        } else {
          meta.setAttribute('content', bgColor);
        }
      });
    };

    applyTheme();
    if (theme === 'system') {
      mql.addEventListener('change', applyTheme);
      return () => mql.removeEventListener('change', applyTheme);
    }
    return undefined;
  }, [theme]);

  return null;
}
