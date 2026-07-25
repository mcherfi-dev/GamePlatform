import { motion } from 'motion/react';
import { cn } from '@/lib/utils/cn';

interface TicTacToeCellProps {
  value: string | null;
  onClick: () => void;
  disabled: boolean;
  label: string;
}

export function TicTacToeCell({ value, onClick, disabled, label }: TicTacToeCellProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || Boolean(value)}
      aria-label={label}
      className={cn(
        'flex aspect-square items-center justify-center rounded-xl border border-border bg-surface text-4xl font-bold transition-colors',
        !value && !disabled && 'hover:bg-primary/10',
        !value && disabled && 'cursor-not-allowed',
        value === 'X' && 'text-primary',
        value === 'O' && 'text-accent'
      )}
    >
      {value && (
        <motion.span
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 18 }}
        >
          {value}
        </motion.span>
      )}
    </button>
  );
}
