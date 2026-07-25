import { Moon, Sun } from 'lucide-react';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function ThemeToggle() {
  const theme = usePlayerStore((state) => state.theme);
  const toggleTheme = usePlayerStore((state) => state.toggleTheme);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}
        >
          {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{theme === 'dark' ? 'Thème clair' : 'Thème sombre'}</TooltipContent>
    </Tooltip>
  );
}
