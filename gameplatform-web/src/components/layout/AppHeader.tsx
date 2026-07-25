import { Link } from 'react-router';
import { Gamepad2 } from 'lucide-react';
import { ConnectionStatusBadge } from './ConnectionStatusBadge';
import { ThemeToggle } from './ThemeToggle';
import { PageContainer } from './PageContainer';

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-lg">
      <PageContainer className="flex items-center justify-between py-4 sm:py-4">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground">
            <Gamepad2 className="size-5" />
          </span>
          <span className="text-gradient-brand hidden text-lg sm:inline">GamePlatform</span>
        </Link>
        <div className="flex items-center gap-3">
          <ConnectionStatusBadge />
          <ThemeToggle />
        </div>
      </PageContainer>
    </header>
  );
}
