import * as signalR from '@microsoft/signalr';
import { HUB_BASE_URL } from '@/lib/utils/env';

/**
 * Shared factory for both hub connections. Deliberately no `skipNegotiation`/forced-WebSocket
 * (the old signalrService.ts did both) — letting SignalR negotiate means it can fall back to
 * another transport if WebSockets are ever blocked, which is more robust than the previous setup.
 */
export function createHubConnection(path: string): signalR.HubConnection {
  return new signalR.HubConnectionBuilder()
    .withUrl(`${HUB_BASE_URL}${path}`, {
      withCredentials: true,
    })
    .withAutomaticReconnect([0, 2000, 5000, 10000, 15000])
    .configureLogging(import.meta.env.DEV ? signalR.LogLevel.Information : signalR.LogLevel.Warning)
    .build();
}
