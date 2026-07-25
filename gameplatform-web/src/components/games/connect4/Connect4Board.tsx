import { CONNECT4_COLS, CONNECT4_ROWS } from '@/lib/utils/connect4';
import { Connect4Cell } from './Connect4Cell';

export function Connect4Board({ board }: { board: number[] }) {
  return (
    <div
      className="grid gap-1.5 rounded-2xl bg-gradient-to-br from-primary to-accent p-3 shadow-xl"
      style={{ gridTemplateColumns: `repeat(${CONNECT4_COLS}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: CONNECT4_ROWS * CONNECT4_COLS }, (_, index) => (
        <Connect4Cell key={index} value={board[index] ?? -1} />
      ))}
    </div>
  );
}
