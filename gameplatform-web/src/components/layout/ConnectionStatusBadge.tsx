import { HubConnectionState } from '@microsoft/signalr';
import { RotateCw, Wifi, WifiOff } from 'lucide-react';
import { useConnectionState } from '@/hooks/useConnectionState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const STATE_LABELS: Record<HubConnectionState, string> = {
  [HubConnectionState.Connected]: 'Connecté',
  [HubConnectionState.Connecting]: 'Connexion…',
  [HubConnectionState.Reconnecting]: 'Reconnexion…',
  [HubConnectionState.Disconnected]: 'Déconnecté',
  [HubConnectionState.Disconnecting]: 'Déconnexion…',
};

export function ConnectionStatusBadge() {
  const { lobby, game, allConnected, anyDisconnected, reconnect } = useConnectionState();

  const variant = allConnected ? 'success' : anyDisconnected ? 'danger' : 'warning';
  const label = allConnected ? 'En ligne' : anyDisconnected ? 'Hors ligne' : 'Connexion…';

  return (
    <div className="flex items-center gap-1.5">
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge variant={variant} className="cursor-default">
            {allConnected ? <Wifi className="size-3" /> : <WifiOff className="size-3" />}
            <span className="hidden sm:inline">{label}</span>
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <p>Salle : {STATE_LABELS[lobby]}</p>
          <p>Partie : {STATE_LABELS[game]}</p>
        </TooltipContent>
      </Tooltip>
      {anyDisconnected && (
        <Button type="button" variant="ghost" size="icon" onClick={reconnect} aria-label="Réessayer la connexion">
          <RotateCw className="size-4" />
        </Button>
      )}
    </div>
  );
}
