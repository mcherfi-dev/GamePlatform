import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createLobby, joinLobby, leaveLobby, type CreateLobbyInput } from '@/lib/api/lobbies';

export function useCreateLobby() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateLobbyInput) => createLobby(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lobbies'] });
    },
  });
}

export function useJoinLobby() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ lobbyId, pseudo, password }: { lobbyId: number; pseudo: string; password?: string }) =>
      joinLobby(lobbyId, pseudo, password),
    onSuccess: (lobby) => {
      queryClient.invalidateQueries({ queryKey: ['lobbies'] });
      queryClient.invalidateQueries({ queryKey: ['lobby', 'code', lobby.lobbyCode] });
    },
  });
}

interface LeaveLobbyVariables {
  lobbyId: number;
  pseudo: string;
  /** Only used to target the right cache entry in onSuccess — not sent to the API. */
  lobbyCode: string;
}

export function useLeaveLobby() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ lobbyId, pseudo }: LeaveLobbyVariables) => leaveLobby(lobbyId, pseudo),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['lobbies'] });
      queryClient.invalidateQueries({ queryKey: ['lobby', 'code', variables.lobbyCode] });
    },
  });
}
