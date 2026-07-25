const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const;

export const TIC_TAC_TOE_CELL_IDS = ['a1', 'a2', 'a3', 'b1', 'b2', 'b3', 'c1', 'c2', 'c3'] as const;

/** Pure win check — the backend never validates Morpion moves, this is the only place it happens. */
export function calculateWinnerSymbol(cells: (string | null)[]): string | null {
  for (const [a, b, c] of WINNING_LINES) {
    const value = cells[a];
    if (value && value === cells[b] && value === cells[c]) {
      return value;
    }
  }
  return null;
}
