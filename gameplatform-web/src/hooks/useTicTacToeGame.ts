import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { SafeLobby } from '@/types/api';
import { calculateWinnerSymbol } from '@/lib/utils/tictactoe';
import { useGameHubEvent, useGameHubInvoke } from './useGameHub';
import { useGameSession } from './useGameSession';

interface UseTicTacToeGameArgs {
  lobby: SafeLobby;
  sessionId: number;
  pseudo: string;
}

/**
 * Purely event-driven: a move is only ever reflected on the board once the server echoes
 * GameActionReceived back (the backend sends it to the whole group, including the sender —
 * confirmed in GameHub.cs). No local optimistic write, so there's a single source of truth and
 * no reconciliation to get wrong.
 */
export function useTicTacToeGame({ lobby, sessionId, pseudo }: UseTicTacToeGameArgs) {
  const [board, setBoard] = useState<(string | null)[]>(() => Array(9).fill(null));
  const [gameOver, setGameOver] = useState(false);
  const [isDraw, setIsDraw] = useState(false);
  const [winnerLabel, setWinnerLabel] = useState<string | null>(null);
  const [pendingMove, setPendingMove] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reportedResultRef = useRef(false);

  useGameSession(sessionId, pseudo);
  const invoke = useGameHubInvoke();

  const myIndex = lobby.players.findIndex((player) => player.pseudo === pseudo);
  const mySymbol: 'X' | 'O' = myIndex === 0 ? 'X' : 'O';
  const opponentSymbol: 'X' | 'O' = mySymbol === 'X' ? 'O' : 'X';
  const opponentName = lobby.players.find((player) => player.pseudo !== pseudo)?.pseudo ?? null;

  const xCount = board.filter((cell) => cell === 'X').length;
  const oCount = board.filter((cell) => cell === 'O').length;
  const nextSymbol: 'X' | 'O' = xCount > oCount ? 'O' : 'X';
  const isMyTurn = !gameOver && !pendingMove && myIndex !== -1 && nextSymbol === mySymbol;

  useGameHubEvent('GameActionReceived', ({ boardIndex, symbol }) => {
    setBoard((prev) => {
      if (prev[boardIndex]) return prev;
      const next = [...prev];
      next[boardIndex] = symbol;
      return next;
    });
    setPendingMove(false);
  });

  useGameHubEvent('GameEnded', ({ winner, hasWinner }) => {
    setGameOver(true);
    setIsDraw(!hasWinner);
    setWinnerLabel(hasWinner ? winner : null);
  });

  useGameHubEvent('PlayerLeft', ({ playerPseudo }) => {
    if (playerPseudo !== pseudo) {
      toast.warning(`${playerPseudo} a quitté la partie.`);
    }
  });

  const playCell = useCallback(
    async (index: number) => {
      if (!isMyTurn || board[index]) return;
      setPendingMove(true);
      try {
        await invoke('SendGameAction', sessionId, index, mySymbol, pseudo);
      } catch (err) {
        setPendingMove(false);
        setError(err instanceof Error ? err.message : "Erreur lors de l'envoi du coup.");
      }
    },
    [invoke, sessionId, mySymbol, pseudo, isMyTurn, board]
  );

  // Whoever just completed the board with THEIR symbol reports the win; for a draw, player 0
  // is the designated reporter — avoids both clients racing to call EndGame simultaneously.
  useEffect(() => {
    if (gameOver || reportedResultRef.current) return;
    const winningSymbol = calculateWinnerSymbol(board);
    if (winningSymbol && winningSymbol === mySymbol) {
      reportedResultRef.current = true;
      invoke('EndGame', sessionId, pseudo, true).catch((err: unknown) => {
        console.error('[tictactoe] échec EndGame', err);
      });
    } else if (!winningSymbol && board.every((cell) => cell !== null) && myIndex === 0) {
      reportedResultRef.current = true;
      invoke('EndGame', sessionId, 'Égalité', false).catch((err: unknown) => {
        console.error('[tictactoe] échec EndGame', err);
      });
    }
  }, [board, gameOver, mySymbol, invoke, sessionId, pseudo, myIndex]);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(null), 4000);
    return () => clearTimeout(timer);
  }, [error]);

  return {
    board,
    mySymbol,
    opponentSymbol,
    opponentName,
    isMyTurn,
    gameOver,
    isDraw,
    winnerLabel,
    error,
    playCell,
  };
}
