import { useMutation } from '@tanstack/react-query';
import { startGame } from '@/lib/api/games';
import { useLobbyHubInvoke } from './useLobbyHub';

export function useStartGame() {
  const invokeLobbyHub = useLobbyHubInvoke();

  return useMutation({
    mutationFn: async ({ lobbyId, gameType }: { lobbyId: number; gameType: string }) => {
      const session = await startGame(lobbyId, gameType);
      try {
        await invokeLobbyHub('StartGame', lobbyId, session.id);
      } catch (error) {
        // The game already started server-side (the REST call above succeeded) — a failed
        // broadcast only means other clients learn about it from their own next poll instead
        // of instantly. Not worth failing the host's own transition for.
        console.error('[lobby] échec de la diffusion StartGame', error);
      }
      return session;
    },
  });
}
