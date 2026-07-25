import type { SafeLobby } from '@/types/api';

/** Shared prop contract for every playable game container (Connect4Game, TicTacToeGame, …). */
export interface GameProps {
  lobby: SafeLobby;
  sessionId: number;
  pseudo: string;
}
