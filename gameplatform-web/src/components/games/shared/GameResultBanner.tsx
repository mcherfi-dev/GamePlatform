import { motion } from 'motion/react';
import { Handshake, PartyPopper } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface GameResultBannerProps {
  isDraw: boolean;
  winnerLabel: string | null;
  isMe: boolean;
}

export function GameResultBanner({ isDraw, winnerLabel, isMe }: GameResultBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      role="status"
      className={cn(
        'flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-center font-medium',
        isDraw
          ? 'border-warning/30 bg-warning/10 text-warning'
          : isMe
            ? 'border-success/30 bg-success/10 text-success'
            : 'border-danger/30 bg-danger/10 text-danger'
      )}
    >
      {isDraw ? <Handshake className="size-5" aria-hidden="true" /> : <PartyPopper className="size-5" aria-hidden="true" />}
      {isDraw ? 'Match nul !' : `${winnerLabel} a gagné !`}
    </motion.div>
  );
}
