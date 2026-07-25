import { useEffect } from 'react';
import { usePlayerStore } from '@/stores/usePlayerStore';

/** Keeps <html class="dark"> in sync with the store (index.html has an inline pre-paint version of this same logic). */
export function useThemeSync(): void {
  const theme = usePlayerStore((state) => state.theme);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);
}
