import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface Connect4ColumnPickerProps {
  columns: number;
  disabled: boolean;
  onPick: (column: number) => void;
}

export function Connect4ColumnPicker({ columns, disabled, onPick }: Connect4ColumnPickerProps) {
  return (
    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {Array.from({ length: columns }, (_, column) => (
        <button
          key={column}
          type="button"
          onClick={() => onPick(column)}
          disabled={disabled}
          aria-label={`Jouer dans la colonne ${column + 1}`}
          className={cn(
            'flex items-center justify-center rounded-md py-2 text-primary transition-colors',
            disabled ? 'cursor-not-allowed opacity-30' : 'hover:bg-primary/10 active:scale-95'
          )}
        >
          <ChevronDown className="size-5" />
        </button>
      ))}
    </div>
  );
}
