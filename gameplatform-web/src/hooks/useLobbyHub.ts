import { useCallback, useEffect, useRef } from 'react';
import { HubConnectionState } from '@microsoft/signalr';
import { useRealtimeContext } from '@/realtime/RealtimeContext';
import type { LobbyHubClientMethods, LobbyHubServerEvents } from '@/realtime/contracts';

export function useLobbyHubState(): HubConnectionState {
  return useRealtimeContext().lobbyState;
}

/**
 * Subscribes to a typed LobbyHub server event for the lifetime of the calling component.
 * `handler` is read through a ref so callers don't need to `useCallback` it themselves —
 * only the event name and the (stable) connection actually drive re-subscription.
 */
export function useLobbyHubEvent<K extends keyof LobbyHubServerEvents>(
  event: K,
  handler: (payload: LobbyHubServerEvents[K]) => void
): void {
  const { lobbyConnection } = useRealtimeContext();
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    const listener = (payload: LobbyHubServerEvents[K]) => handlerRef.current(payload);
    lobbyConnection.on(event, listener);
    return () => {
      lobbyConnection.off(event, listener);
    };
  }, [lobbyConnection, event]);
}

export function useLobbyHubInvoke() {
  const { lobbyConnection, lobbyState } = useRealtimeContext();
  return useCallback(
    async <K extends keyof LobbyHubClientMethods>(method: K, ...args: LobbyHubClientMethods[K]): Promise<void> => {
      if (lobbyState !== HubConnectionState.Connected) {
        throw new Error('Connexion à la salle indisponible.');
      }
      await lobbyConnection.invoke(method, ...args);
    },
    [lobbyConnection, lobbyState]
  );
}
