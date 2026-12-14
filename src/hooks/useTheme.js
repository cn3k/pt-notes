import { useCallback } from 'react';
import { store } from '../lib/storage.js';

// theme.js picks the theme on load, this just flips it and remembers
export function useThemeToggle() {
  return useCallback(() => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store.set('ptn-theme', next);
  }, []);
}
