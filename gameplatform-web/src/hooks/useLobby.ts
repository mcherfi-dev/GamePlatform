import { useQuery } from '@tanstack/react-query';
import { getLobbyByCode } from '@/lib/api/lobbies';

/**
 * Polls only while it matters: once `status` moves away from WaitingForPlayers, the hub events
 * (GameStarted, etc.) are the live channel and REST polling for this lobby stops on its own.
 */
export function useLobbyByCode(code: string | undefined) {
  return useQuery({
    queryKey: ['lobby', 'code', code],
    queryFn: () => getLobbyByCode(code!),
    enabled: Boolean(code),
    refetchInterval: (query) => (query.state.data?.status === 'WaitingForPlayers' ? 2000 : false),
  });
}
