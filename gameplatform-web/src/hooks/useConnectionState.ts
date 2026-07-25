import { HubConnectionState } from '@microsoft/signalr';
import { useRealtimeContext } from '@/realtime/RealtimeContext';

export interface ConnectionState {
  lobby: HubConnectionState;
  game: HubConnectionState;
  allConnected: boolean;
  anyDisconnected: boolean;
  reconnect: () => void;
}

export function useConnectionState(): ConnectionState {
  const { lobbyState, gameState, reconnect } = useRealtimeContext();
  return {
    lobby: lobbyState,
    game: gameState,
    allConnected: lobbyState === HubConnectionState.Connected && gameState === HubConnectionState.Connected,
    anyDisconnected:
      lobbyState === HubConnectionState.Disconnected || gameState === HubConnectionState.Disconnected,
    reconnect,
  };
}
