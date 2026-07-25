import type { GameStatus, GameType, LobbyStatus } from './domain';

/**
 * Wire shapes returned by GamePlatform.API (camelCase — System.Text.Json Web defaults).
 * Dates are ISO-8601 strings, never `Date` — axios/fetch never parse them automatically,
 * parse explicitly with `new Date(iso)` only where a component actually needs to display one.
 */

export interface Player {
  id: number;
  pseudo: string;
  createdAt: string;
}

export interface Lobby {
  id: number;
  lobbyCode: string;
  creatorId: number;
  creator: Player | null;
  gameType: GameType;
  status: LobbyStatus;
  maxPlayers: number;
  isPrivate: boolean;
  /**
   * The backend serializes this in clear text whenever isPrivate is true (no [JsonIgnore]).
   * Never read this field in app code — lib/api/lobbies.ts strips it before returning a
   * SafeLobby, which is the type every hook/component should use instead.
   */
  privatePassword?: string | null;
  players: Player[];
  createdAt: string;
}

/** What the rest of the app actually works with — never carries a lobby password. */
export type SafeLobby = Omit<Lobby, 'privatePassword'>;

export interface GameSession {
  id: number;
  lobbyId: number;
  status: GameStatus;
  winnerId: number | null;
  startedAt: string;
  endedAt: string | null;
  gameState: string;
}

export interface Connect4BoardDto {
  id: number;
  gameSessionId: number;
  board: number[];
  currentPlayerIndex: number;
  createdAt: string;
  updatedAt: string;
}

/** Returned by GET /api/scores/* — no UI consumes this yet, kept for contract parity. */
export interface Score {
  id: number;
  playerId: number;
  gameType: GameType;
  points: number;
  time: string | null;
  recordedAt: string;
  player: Player | null;
}

/** Returned by IGameService.GetGameActionsAsync — not exposed by any controller today. */
export interface GameAction {
  id: number;
  gameSessionId: number;
  playerId: number;
  actionType: string;
  actionData: string;
  createdAt: string;
}
