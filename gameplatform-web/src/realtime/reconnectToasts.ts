import type { HubConnection } from '@microsoft/signalr';
import { toast } from 'sonner';

/**
 * `label` should read naturally after "Connexion" — e.g. "au lobby" / "à la partie".
 * SignalR has no `off` for onreconnecting/onreconnected/onclose, so callers must only ever
 * invoke this once per connection instance (RealtimeProvider guards this — see useManagedConnection).
 */
export function attachConnectionToasts(connection: HubConnection, label: string): void {
  connection.onreconnecting(() => {
    toast.warning(`Connexion ${label} interrompue`, {
      description: 'Reconnexion en cours…',
    });
  });

  connection.onreconnected(() => {
    toast.success(`Connexion ${label} rétablie`);
  });

  connection.onclose((error) => {
    if (error) {
      toast.error(`Connexion ${label} perdue`, {
        description: 'La reconnexion automatique a été abandonnée. Réessayez manuellement.',
      });
    }
  });
}
