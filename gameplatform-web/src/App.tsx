import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { BrowserRouter } from 'react-router';
import { Toaster } from 'sonner';
import { queryClient } from '@/lib/queryClient';
import { RealtimeProvider } from '@/realtime/RealtimeProvider';
import { TooltipProvider } from '@/components/ui/tooltip';
import { AppHeader } from '@/components/layout/AppHeader';
import { AppRoutes } from '@/routes/router';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useThemeSync } from '@/hooks/useThemeSync';

function AppShell() {
  useThemeSync();
  const theme = usePlayerStore((state) => state.theme);

  return (
    <div className="bg-app-gradient min-h-screen">
      <AppHeader />
      <main>
        <AppRoutes />
      </main>
      <Toaster richColors position="bottom-right" theme={theme} />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RealtimeProvider>
        <TooltipProvider delayDuration={200}>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </TooltipProvider>
      </RealtimeProvider>
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

export default App;
