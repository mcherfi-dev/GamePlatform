import type { Connect4ResultName } from '@/types/domain';

/**
 * Single source of truth for the SignalR wire contract — mirrors exactly what's defined in
 * GamePlatform.API/Hubs/LobbyHub.cs and GameHub.cs. Nothing outside realtime/ or the hooks in
 * hooks/use{Lobby,Game}Hub.ts should reference a raw event-name string or hub payload `any`.
 */

// ---- LobbyHub (/hubs/lobby) ----

export interface LobbyHubServerEvents {
  /** Broadcast by StartGame(lobbyId, sessionId). */
  GameStarted: { sessionId: number };
  /**
   * CONFIRMED DEAD on the current backend: LobbyService never uses IHubContext, and the hub
   * method that broadcasts this is never invoked by any client. Kept typed defensively so it
   * "just works" for free if the backend ever wires up real broadcasting — never relied upon
   * for correctness today (see hooks/usePublicLobbies.ts for the actual freshness strategy).
   */
  LobbyCreated: { gameType: string; creatorPseudo: string; maxPlayers: number };
  /** Never sent by the current backend at all (no handler emits it) — same defensive-only status. */
  LobbyUpdated: unknown;
  /** Broadcast by the (also unused) JoinLobby hub method — kept for the same defensive reason. */
  PlayerJoinedLobby: { lobbyCode: string; playerPseudo: string };
}

export interface LobbyHubClientMethods {
  /** The only LobbyHub method actually invoked by this app — CreateLobby/JoinLobby/etc. are dead server-side. */
  StartGame: [lobbyId: number, sessionId: number];
}

// ---- GameHub (/hubs/game) ----

export interface GameHubServerEvents {
  PlayerJoined: { playerPseudo: string };
  PlayerLeft: { playerPseudo: string };
  /** Morpion move relay — the server does not validate or track win/draw state itself. */
  GameActionReceived: { boardIndex: number; symbol: 'X' | 'O'; playerPseudo: string; timestamp: string };
  GameEnded: { winner: string; hasWinner: boolean; timestamp: string };
  /** Puissance 4 — server-authoritative, full board sent back after every valid move. */
  Connect4BoardUpdated: {
    board: number[];
    currentPlayer: number;
    column: number;
    result: Connect4ResultName;
    winnerId: number | null;
    gameEnded: boolean;
  };
  Error: { message: string };
}

export interface GameHubClientMethods {
  JoinGame: [sessionId: number, playerPseudo: string];
  LeaveGame: [sessionId: number, playerPseudo: string];
  SendGameAction: [sessionId: number, boardIndex: number, symbol: 'X' | 'O', playerPseudo: string];
  EndGame: [sessionId: number, winner: string, hasWinner: boolean];
  PlayConnect4Move: [sessionId: number, column: number, playerPseudo: string];
}
