import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { Player, SafeLobby } from '@/types/api';
import { getConnect4Board } from '@/lib/api/games';
import { CONNECT4_COLS, CONNECT4_ROWS } from '@/lib/utils/connect4';
import { useGameHubEvent, useGameHubInvoke } from './useGameHub';
import { useGameSession } from './useGameSession';

interface UseConnect4GameArgs {
  lobby: SafeLobby;
  sessionId: number;
  pseudo: string;
}

export function useConnect4Game({ lobby, sessionId, pseudo }: UseConnect4GameArgs) {
  const [board, setBoard] = useState<number[]>(() => Array(CONNECT4_ROWS * CONNECT4_COLS).fill(-1));
  const [currentPlayer, setCurrentPlayer] = useState(0);
  const [gameEnded, setGameEnded] = useState(false);
  const [winnerId, setWinnerId] = useState<number | null>(null);
  const [isDraw, setIsDraw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasLiveUpdateRef = useRef(false);

  useGameSession(sessionId, pseudo);
  const invoke = useGameHubInvoke();

  // One-time rehydration (e.g. after a page refresh mid-game) via the REST endpoint the
  // backend already exposes for this — never called by the pre-rewrite front end. Guarded by
  // hasLiveUpdateRef so a slow response can't clobber a board already advanced by a live move.
  const { data: initialBoard, isLoading: boardLoading } = useQuery({
    queryKey: ['connect4', 'board', sessionId],
    queryFn: () => getConnect4Board(sessionId),
    staleTime: Infinity,
  });

  useEffect(() => {
    if (initialBoard && !hasLiveUpdateRef.current) {
      setBoard(initialBoard.board);
      setCurrentPlayer(initialBoard.currentPlayerIndex);
    }
  }, [initialBoard]);

  useGameHubEvent('Connect4BoardUpdated', (payload) => {
    hasLiveUpdateRef.current = true;
    setBoard(payload.board);
    setCurrentPlayer(payload.currentPlayer);
    if (payload.gameEnded) {
      setGameEnded(true);
      setWinnerId(payload.winnerId);
      setIsDraw(payload.result === 'GameDraw');
    }
  });

  useGameHubEvent('Error', ({ message }) => {
    setError(message);
  });

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(null), 4000);
    return () => clearTimeout(timer);
  }, [error]);

  const myIndex = lobby.players.findIndex((player) => player.pseudo === pseudo);
  const isMyTurn = myIndex !== -1 && myIndex === currentPlayer && !gameEnded;

  const playColumn = useCallback(
    async (column: number) => {
      if (!isMyTurn || gameEnded) return;
      try {
        await invoke('PlayConnect4Move', sessionId, column, pseudo);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur lors de l'envoi du coup.");
      }
    },
    [invoke, sessionId, pseudo, isMyTurn, gameEnded]
  );

  const winner: Player | null = winnerId != null ? (lobby.players.find((p) => p.id === winnerId) ?? null) : null;

  return {
    board,
    currentPlayer,
    gameEnded,
    isDraw,
    winner,
    error,
    isMyTurn,
    myIndex,
    loading: boardLoading && !hasLiveUpdateRef.current,
    playColumn,
  };
}
