import { cn } from '@/lib/utils/cn';

interface PlayerBadgeProps {
  label: string;
  active: boolean;
  colorClassName?: string;
}

export function PlayerBadge({ label, active, colorClassName }: PlayerBadgeProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-all',
        active
          ? 'scale-105 border-primary bg-primary/10 text-primary shadow-sm'
          : 'border-border text-muted-foreground'
      )}
    >
      {colorClassName && <span className={cn('size-2.5 rounded-full', colorClassName)} aria-hidden="true" />}
      {label}
    </div>
  );
}
