import { useQuery } from '@tanstack/react-query';
import { getAvailableGames, getGameRules } from '@/lib/api/games';

export function useGameTypes() {
  return useQuery({
    queryKey: ['games', 'types'],
    queryFn: getAvailableGames,
    staleTime: 60_000,
  });
}

export function useGameRules() {
  return useQuery({
    queryKey: ['games', 'rules'],
    queryFn: getGameRules,
    staleTime: 60_000,
  });
}
