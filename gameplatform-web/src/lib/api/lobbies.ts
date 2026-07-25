import type { Lobby, SafeLobby } from '@/types/api';
import { apiClient } from './client';

/**
 * Explicit allowlist (not a `delete privatePassword` denylist): even if the backend starts
 * returning another sensitive field tomorrow, it won't leak through here by default.
 */
function toSafeLobby(lobby: Lobby): SafeLobby {
  return {
    id: lobby.id,
    lobbyCode: lobby.lobbyCode,
    creatorId: lobby.creatorId,
    creator: lobby.creator,
    gameType: lobby.gameType,
    status: lobby.status,
    maxPlayers: lobby.maxPlayers,
    isPrivate: lobby.isPrivate,
    players: lobby.players,
    createdAt: lobby.createdAt,
  };
}

export interface CreateLobbyInput {
  gameType: string;
  creatorPseudo: string;
  maxPlayers: number;
  isPrivate: boolean;
  password?: string;
}

export async function createLobby(input: CreateLobbyInput): Promise<SafeLobby> {
  const { data } = await apiClient.post<Lobby>('/lobbies', input);
  return toSafeLobby(data);
}

export async function getPublicLobbies(): Promise<SafeLobby[]> {
  const { data } = await apiClient.get<Lobby[]>('/lobbies/public');
  return data.map(toSafeLobby);
}

export async function getLobby(id: number): Promise<SafeLobby> {
  const { data } = await apiClient.get<Lobby>(`/lobbies/${id}`);
  return toSafeLobby(data);
}

export async function getLobbyByCode(code: string): Promise<SafeLobby> {
  const { data } = await apiClient.get<Lobby>(`/lobbies/code/${encodeURIComponent(code)}`);
  return toSafeLobby(data);
}

export async function joinLobby(lobbyId: number, playerPseudo: string, password?: string): Promise<SafeLobby> {
  const { data } = await apiClient.post<Lobby>(`/lobbies/${lobbyId}/join`, { playerPseudo, password });
  return toSafeLobby(data);
}

export async function leaveLobby(lobbyId: number, playerPseudo: string): Promise<void> {
  await apiClient.post(`/lobbies/${lobbyId}/leave`, { playerPseudo });
}
