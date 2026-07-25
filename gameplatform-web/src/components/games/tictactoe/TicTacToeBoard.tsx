import { TIC_TAC_TOE_CELL_IDS } from '@/lib/utils/tictactoe';
import { TicTacToeCell } from './TicTacToeCell';

interface TicTacToeBoardProps {
  board: (string | null)[];
  onPlay: (index: number) => void;
  disabled: boolean;
}

export function TicTacToeBoard({ board, onPlay, disabled }: TicTacToeBoardProps) {
  return (
    <div className="grid grid-cols-3 gap-2" role="grid" aria-label="Grille du Morpion">
      {TIC_TAC_TOE_CELL_IDS.map((id, index) => (
        <TicTacToeCell
          key={id}
          value={board[index]}
          onClick={() => onPlay(index)}
          disabled={disabled}
          label={board[index] ? `Case ${id}, occupée par ${board[index]}` : `Jouer en case ${id}`}
        />
      ))}
    </div>
  );
}
