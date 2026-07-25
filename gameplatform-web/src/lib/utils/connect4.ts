export const CONNECT4_ROWS = 6;
export const CONNECT4_COLS = 7;

export type Connect4CellColor = 'empty' | 'red' | 'yellow';

/** Board encoding from the backend (Connect4Board.Board): -1 empty, 1 player index 0, 2 player index 1. */
export function connect4CellColor(value: number): Connect4CellColor {
  if (value === 1) return 'red';
  if (value === 2) return 'yellow';
  return 'empty';
}
