import { createContext, useContext } from 'react';
import type { HubConnection, HubConnectionState } from '@microsoft/signalr';

export interface RealtimeContextValue {
  lobbyConnection: HubConnection;
  lobbyState: HubConnectionState;
  gameConnection: HubConnection;
  gameState: HubConnectionState;
  /** Manual escape hatch for when withAutomaticReconnect exhausts its retry delays and gives up. */
  reconnect: () => void;
}

export const RealtimeContext = createContext<RealtimeContextValue | null>(null);

export function useRealtimeContext(): RealtimeContextValue {
  const ctx = useContext(RealtimeContext);
  if (!ctx) {
    throw new Error('useRealtimeContext must be used within a <RealtimeProvider>.');
  }
  return ctx;
}
