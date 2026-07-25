import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Crown, Users } from 'lucide-react';
import type { SafeLobby } from '@/types/api';
import { gameTypeLabel } from '@/types/domain';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useJoinLobby } from '@/hooks/useLobbyMutations';
import { getFrenchErrorMessage } from '@/lib/api/errors';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function LobbyCard({ lobby }: { lobby: SafeLobby }) {
  const navigate = useNavigate();
  const pseudo = usePlayerStore((state) => state.pseudo);
  const joinLobby = useJoinLobby();

  const isFull = lobby.players.length >= lobby.maxPlayers;
  const alreadyJoined = lobby.players.some((p) => p.pseudo === pseudo);

  const handleJoin = async () => {
    if (!pseudo) {
      toast.error('Choisissez un pseudo avant de rejoindre une partie.');
      return;
    }
    if (alreadyJoined) {
      navigate(`/lobby/${lobby.lobbyCode}`);
      return;
    }
    try {
      await joinLobby.mutateAsync({ lobbyId: lobby.id, pseudo });
      navigate(`/lobby/${lobby.lobbyCode}`);
    } catch (error) {
      toast.error(getFrenchErrorMessage(error));
    }
  };

  return (
    <Card className="flex flex-col justify-between transition-transform hover:-translate-y-0.5">
      <CardContent className="space-y-3 py-5">
        <Badge variant="primary">{gameTypeLabel(lobby.gameType)}</Badge>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Crown className="size-4" aria-hidden="true" />
          <span>{lobby.creator?.pseudo ?? 'Inconnu'}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="size-4" aria-hidden="true" />
          <span>
            {lobby.players.length}/{lobby.maxPlayers} joueurs
          </span>
        </div>
      </CardContent>
      <CardContent className="pt-0">
        {isFull && !alreadyJoined ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="block">
                <Button className="w-full" disabled>
                  Complet
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>Cette partie a atteint son nombre maximal de joueurs.</TooltipContent>
          </Tooltip>
        ) : (
          <Button className="w-full" onClick={handleJoin} loading={joinLobby.isPending}>
            {alreadyJoined ? 'Retourner à la partie' : 'Rejoindre'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
