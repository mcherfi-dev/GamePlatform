import type { Connect4BoardDto, GameSession } from '@/types/api';
import { apiClient } from './client';

export interface GameRules {
  min: number;
  max: number;
}

export async function getAvailableGames(): Promise<string[]> {
  const { data } = await apiClient.get<string[]>('/games/types');
  return data;
}

export async function getGameRules(): Promise<Record<string, GameRules>> {
  const { data } = await apiClient.get<Record<string, GameRules>>('/games/rules');
  return data;
}

export async function startGame(lobbyId: number, gameType: string): Promise<GameSession> {
  const { data } = await apiClient.post<GameSession>('/games/start', { lobbyId, gameType });
  return data;
}

export async function getConnect4Board(sessionId: number): Promise<Connect4BoardDto> {
  const { data } = await apiClient.get<Connect4BoardDto>(`/games/connect4/board/${sessionId}`);
  return data;
}
