import { Crown, LogOut, Play, Users } from 'lucide-react';
import type { SafeLobby } from '@/types/api';
import { gameTypeLabel } from '@/types/domain';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { InviteLinkPanel } from './InviteLinkPanel';

interface WaitingRoomProps {
  lobby: SafeLobby;
  pseudo: string;
  isHost: boolean;
  onStart: () => void;
  onLeave: () => void;
  starting: boolean;
  leaving: boolean;
}

export function WaitingRoom({ lobby, pseudo, isHost, onStart, onLeave, starting, leaving }: WaitingRoomProps) {
  const isReady = lobby.players.length >= lobby.maxPlayers;

  return (
    <Card className="mx-auto max-w-lg animate-fade-in">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{gameTypeLabel(lobby.gameType)}</CardTitle>
          <Badge variant="outline" className="font-mono">
            {lobby.lobbyCode}
          </Badge>
        </div>
        <CardDescription>Salle d'attente, la partie démarre dès que l'hôte est prêt.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-sm font-medium">
            <Users className="size-4" aria-hidden="true" />
            Joueurs ({lobby.players.length}/{lobby.maxPlayers})
          </p>
          <ul className="space-y-1.5">
            {lobby.players.map((player) => (
              <li key={player.id} className="flex items-center justify-between rounded-lg bg-muted px-3 py-2 text-sm">
                <span className="flex items-center gap-2">
                  {player.pseudo}
                  {player.pseudo === pseudo && <Badge variant="primary">Toi</Badge>}
                </span>
                {player.pseudo === lobby.creator?.pseudo && <Crown className="size-4 text-warning" aria-label="Hôte" />}
              </li>
            ))}
          </ul>
        </div>

        {lobby.isPrivate && isHost && <InviteLinkPanel lobbyCode={lobby.lobbyCode} />}
      </CardContent>
      <CardFooter className="flex-col gap-2">
        {isHost ? (
          <Button className="w-full" onClick={onStart} disabled={!isReady} loading={starting}>
            <Play className="size-4" aria-hidden="true" />
            {isReady ? 'Démarrer la partie' : `En attente de joueurs (${lobby.players.length}/${lobby.maxPlayers})`}
          </Button>
        ) : (
          <p className="text-center text-sm text-muted-foreground">En attente que l'hôte démarre la partie…</p>
        )}
        <Button className="w-full" variant="ghost" onClick={onLeave} loading={leaving}>
          <LogOut className="size-4" aria-hidden="true" />
          Quitter la partie
        </Button>
      </CardFooter>
    </Card>
  );
}
