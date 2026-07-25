/**
 * String-literal mirrors of the backend enums (GamePlatform.Core/Enums/*.cs).
 * The API serializes enums as their member names (JsonStringEnumConverter), so these
 * unions are the wire format — not TS `enum`s, which the project's `erasableSyntaxOnly`
 * tsconfig option disallows anyway.
 */

export type GameType =
  | 'SpeedTyping'
  | 'Puissance4'
  | 'Morpion'
  | 'Mastermind'
  | 'TicTacBoom'
  | 'BatailleNavale'
  | 'PetitBac'
  | 'CourseLabyrinthe';

/** Only these two are wired to a playable board today (backend + frontend). */
export const PLAYABLE_GAME_TYPES = ['Morpion', 'Puissance4'] as const satisfies readonly GameType[];
export type PlayableGameType = (typeof PLAYABLE_GAME_TYPES)[number];

export function isPlayableGameType(gameType: string): gameType is PlayableGameType {
  return (PLAYABLE_GAME_TYPES as readonly string[]).includes(gameType);
}

/** Display name for a GameType — the wire value ("Puissance4") is a raw enum name, not meant to be shown as-is. */
const GAME_TYPE_LABELS: Record<PlayableGameType, string> = {
  Morpion: 'Morpion',
  Puissance4: 'Puissance 4',
};

export function gameTypeLabel(gameType: string): string {
  return isPlayableGameType(gameType) ? GAME_TYPE_LABELS[gameType] : gameType;
}

export type LobbyStatus = 'WaitingForPlayers' | 'GameStarted' | 'Finished';

export type GameStatus = 'InProgress' | 'Finished' | 'Abandoned';

export type Connect4ResultName = 'InvalidMove' | 'MoveMade' | 'PlayerWon' | 'GameDraw';
