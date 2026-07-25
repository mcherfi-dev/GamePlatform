import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    // The vendor tree (React Router, TanStack Query, Radix, motion, SignalR, RHF+Zod…) is
    // almost entirely needed for the first paint already (RealtimeProvider + the home page
    // pull in most of it) — the one genuinely deferrable slice (the game boards) is already
    // code-split via React.lazy in components/games/gameRegistry.ts. Raising this instead of
    // chasing manualChunks splits that would mostly just reshuffle, not shrink, the download.
    chunkSizeWarningLimit: 850,
  },
})
