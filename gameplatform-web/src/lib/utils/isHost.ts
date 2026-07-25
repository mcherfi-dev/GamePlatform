import type { SafeLobby } from '@/types/api';

/**
 * Soft UX signal only, never a security boundary: the backend has no auth system, pseudo is
 * an unauthenticated free-text claim, so two different people could in principle share one.
 */
export function isHost(lobby: Pick<SafeLobby, 'creator'>, pseudo: string | null): boolean {
  return Boolean(pseudo) && lobby.creator?.pseudo === pseudo;
}
