import { useEffect, useRef } from 'react';
import { HubConnectionState } from '@microsoft/signalr';
import { toast } from 'sonner';
import { useGameHubEvent, useGameHubInvoke, useGameHubState } from './useGameHub';

/**
 * Owns JoinGame/LeaveGame + PlayerJoined/PlayerLeft — shared by both games (Connect4 and
 * TicTacToe each layer their own move logic on top, since their server contracts differ).
 *
 * StrictMode-safe by the same logic as RealtimeProvider's connection lifecycle: a naive
 * mount/cleanup effect sends a real LeaveGame (broadcast to the other player) during React 19
 * StrictMode's dev-only mount -> cleanup -> mount cycle, which is a false "opponent left"
 * notification, not a real leave. The cleanup defers LeaveGame by a tick; the immediate
 * remount cancels it and — since we never actually left — skips re-sending JoinGame too
 * (which would otherwise double-broadcast PlayerJoined to the other player).
 *
 * Re-runs on every transition into `Connected`, including reconnects: SignalR does not restore
 * server-side group membership after a dropped connection, so re-invoking JoinGame is what
 * actually puts this client back in the `game-{sessionId}` group.
 */
export function useGameSession(sessionId: number, pseudo: string): void {
  const gameState = useGameHubState();
  const invoke = useGameHubInvoke();
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useGameHubEvent('PlayerJoined', ({ playerPseudo }) => {
    if (playerPseudo !== pseudo) toast.info(`${playerPseudo} a rejoint la partie.`);
  });

  useGameHubEvent('PlayerLeft', ({ playerPseudo }) => {
    toast.warning(`${playerPseudo} a quitté la partie.`);
  });

  useEffect(() => {
    if (gameState !== HubConnectionState.Connected) return;

    if (leaveTimerRef.current !== null) {
      // Phantom StrictMode remount: a leave was scheduled but never actually happened — we're
      // still joined, so don't cancel-and-rejoin (that would double-broadcast PlayerJoined).
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    } else {
      invoke('JoinGame', sessionId, pseudo).catch((error: unknown) => {
        console.error('[game] échec JoinGame', error);
      });
    }

    return () => {
      leaveTimerRef.current = setTimeout(() => {
        leaveTimerRef.current = null;
        invoke('LeaveGame', sessionId, pseudo).catch(() => {});
      }, 0);
    };
  }, [sessionId, pseudo, gameState, invoke]);
}
