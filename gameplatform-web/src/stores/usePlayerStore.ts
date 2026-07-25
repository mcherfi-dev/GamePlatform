import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark';

interface PlayerState {
  pseudo: string | null;
  theme: Theme;
  setPseudo: (pseudo: string) => void;
  clearPseudo: () => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      pseudo: null,
      theme: 'dark',
      setPseudo: (pseudo) => set({ pseudo: pseudo.trim() }),
      clearPseudo: () => set({ pseudo: null }),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
    }),
    {
      name: 'gameplatform-player-store',
      // Explicit allowlist: a join-lobby password or any future form field must never
      // end up in localStorage by accident.
      partialize: (state) => ({ pseudo: state.pseudo, theme: state.theme }),
    }
  )
);
