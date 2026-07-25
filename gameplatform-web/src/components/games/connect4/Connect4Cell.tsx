import { motion } from 'motion/react';
import { connect4CellColor } from '@/lib/utils/connect4';
import { cn } from '@/lib/utils/cn';

const COLOR_CLASSES: Record<'red' | 'yellow', string> = {
  red: 'bg-gradient-to-br from-rose-400 to-rose-600 shadow-lg shadow-rose-500/40',
  yellow: 'bg-gradient-to-br from-amber-300 to-amber-500 shadow-lg shadow-amber-400/40',
};

export function Connect4Cell({ value }: { value: number }) {
  const color = connect4CellColor(value);

  return (
    <div className="relative flex aspect-square items-center justify-center rounded-full bg-black/10 p-1">
      <div className="relative size-full overflow-hidden rounded-full bg-background/90">
        {color !== 'empty' && (
          <motion.div
            key={color}
            initial={{ y: '-140%' }}
            animate={{ y: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className={cn('size-full rounded-full', COLOR_CLASSES[color])}
          />
        )}
      </div>
    </div>
  );
}
