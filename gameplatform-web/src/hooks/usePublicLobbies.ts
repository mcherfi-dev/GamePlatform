import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getPublicLobbies } from '@/lib/api/lobbies';
import { useLobbyHubEvent } from './useLobbyHub';

/**
 * Freshness comes from three layers: a 5s background poll, immediate invalidation from your
 * own mutations (see useLobbyMutations), and these defensive hub listeners — LobbyCreated /
 * LobbyUpdated / PlayerJoinedLobby are never actually broadcast by the current backend
 * (verified: LobbyService has no IHubContext usage), so this third layer is a no-op today but
 * starts working for free the moment the backend adds real broadcasting.
 */
export function usePublicLobbies() {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['lobbies'] });

  useLobbyHubEvent('LobbyCreated', invalidate);
  useLobbyHubEvent('LobbyUpdated', invalidate);
  useLobbyHubEvent('PlayerJoinedLobby', invalidate);

  return useQuery({
    queryKey: ['lobbies', 'public'],
    queryFn: getPublicLobbies,
    refetchInterval: 5000,
  });
}
