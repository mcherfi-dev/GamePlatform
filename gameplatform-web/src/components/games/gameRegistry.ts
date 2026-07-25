import { lazy, type ComponentType } from 'react';
import type { PlayableGameType } from '@/types/domain';
import type { GameProps } from './shared/GameProps';

// Lazy: game boards (+ their motion-heavy cell animations) aren't needed until a game actually
// starts, so they're a natural code-split boundary out of the initial bundle.
const TicTacToeGame = lazy(() => import('./tictactoe/TicTacToeGame').then((m) => ({ default: m.TicTacToeGame })));
const Connect4Game = lazy(() => import('./connect4/Connect4Game').then((m) => ({ default: m.Connect4Game })));

export const GAME_COMPONENTS: Record<PlayableGameType, ComponentType<GameProps>> = {
  Morpion: TicTacToeGame,
  Puissance4: Connect4Game,
};
