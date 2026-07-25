import { useCallback, useEffect, useRef } from 'react';
import { HubConnectionState } from '@microsoft/signalr';
import { useRealtimeContext } from '@/realtime/RealtimeContext';
import type { GameHubClientMethods, GameHubServerEvents } from '@/realtime/contracts';

export function useGameHubState(): HubConnectionState {
  return useRealtimeContext().gameState;
}

/**
 * Subscribes to a typed GameHub server event for the lifetime of the calling component.
 * `handler` is read through a ref so callers don't need to `useCallback` it themselves —
 * only the event name and the (stable) connection actually drive re-subscription.
 */
export function useGameHubEvent<K extends keyof GameHubServerEvents>(
  event: K,
  handler: (payload: GameHubServerEvents[K]) => void
): void {
  const { gameConnection } = useRealtimeContext();
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    const listener = (payload: GameHubServerEvents[K]) => handlerRef.current(payload);
    gameConnection.on(event, listener);
    return () => {
      gameConnection.off(event, listener);
    };
  }, [gameConnection, event]);
}

export function useGameHubInvoke() {
  const { gameConnection, gameState } = useRealtimeContext();
  return useCallback(
    async <K extends keyof GameHubClientMethods>(method: K, ...args: GameHubClientMethods[K]): Promise<void> => {
      if (gameState !== HubConnectionState.Connected) {
        throw new Error('Connexion à la partie indisponible.');
      }
      await gameConnection.invoke(method, ...args);
    },
    [gameConnection, gameState]
  );
}
