import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HubConnectionState, type HubConnection } from '@microsoft/signalr';
import { createHubConnection } from './connections';
import { attachConnectionToasts } from './reconnectToasts';
import { RealtimeContext } from './RealtimeContext';

interface ManagedConnection {
  connection: HubConnection;
  state: HubConnectionState;
  reconnect: () => void;
}

/**
 * Owns exactly one HubConnection for its entire lifetime — no `.start()` at module load (the
 * anti-pattern in the old signalrService.ts), no component ever starts/stops it directly.
 *
 * React 19 StrictMode (dev only) mounts -> cleans up -> remounts synchronously. A naive
 * `useEffect` would `.stop()` a connection the immediate remount still needs. Fix: the cleanup
 * defers `.stop()` by one tick and the next effect run cancels that pending stop if it hasn't
 * fired yet — so a StrictMode phantom-unmount never tears down a connection still in use, while
 * a genuine final unmount still stops it correctly.
 */
function useManagedConnection(path: string, label: string): ManagedConnection {
  const connRef = useRef<HubConnection | null>(null);
  if (!connRef.current) {
    connRef.current = createHubConnection(path);
  }
  const connection = connRef.current;

  const [state, setState] = useState<HubConnectionState>(connection.state);
  const sync = () => setState(connection.state);

  // Persistent lifecycle listeners (SignalR has no `off` for these) are attached exactly once
  // per connection instance — guarded by a ref so it survives StrictMode's double render too.
  const setupDoneRef = useRef(false);
  if (!setupDoneRef.current) {
    setupDoneRef.current = true;
    connection.onreconnecting(sync);
    connection.onreconnected(sync);
    connection.onclose(sync);
    attachConnectionToasts(connection, label);
  }

  const stopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (stopTimerRef.current !== null) {
      clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }

    if (connection.state === HubConnectionState.Disconnected) {
      connection
        .start()
        .then(sync)
        .catch((error: unknown) => {
          console.error(`[realtime] échec de connexion (${label})`, error);
          sync();
        });
    } else {
      sync();
    }

    return () => {
      stopTimerRef.current = setTimeout(() => {
        if (connection.state !== HubConnectionState.Disconnected) {
          void connection.stop();
        }
      }, 0);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `sync` is stable in practice (closes only over the ref-held `connection`)
  }, [connection, label]);

  const reconnect = () => {
    if (connection.state === HubConnectionState.Disconnected) {
      connection
        .start()
        .then(sync)
        .catch((error: unknown) => {
          console.error(`[realtime] échec de reconnexion manuelle (${label})`, error);
        });
    }
  };

  return { connection, state, reconnect };
}

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const lobby = useManagedConnection('/lobby', 'à la salle');
  const game = useManagedConnection('/game', 'à la partie');

  return (
    <RealtimeContext.Provider
      value={{
        lobbyConnection: lobby.connection,
        lobbyState: lobby.state,
        gameConnection: game.connection,
        gameState: game.state,
        reconnect: () => {
          lobby.reconnect();
          game.reconnect();
        },
      }}
    >
      {children}
    </RealtimeContext.Provider>
  );
}
