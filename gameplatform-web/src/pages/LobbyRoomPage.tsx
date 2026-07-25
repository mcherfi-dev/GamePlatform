import { Suspense, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { AlertTriangle } from 'lucide-react';
import { useLobbyByCode } from '@/hooks/useLobby';
import { useJoinLobby, useLeaveLobby } from '@/hooks/useLobbyMutations';
import { useStartGame } from '@/hooks/useStartGame';
import { useLobbyHubEvent } from '@/hooks/useLobbyHub';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { isHost as computeIsHost } from '@/lib/utils/isHost';
import { gameTypeLabel, isPlayableGameType } from '@/types/domain';
import { getFrenchErrorMessage } from '@/lib/api/errors';
import { PageContainer } from '@/components/layout/PageContainer';
import { PseudoGateForm } from '@/components/lobby/PseudoGateForm';
import { WaitingRoom } from '@/components/lobby/WaitingRoom';
import { JoinPasswordDialog } from '@/components/lobby/JoinPasswordDialog';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { GAME_COMPONENTS } from '@/components/games/gameRegistry';

export function LobbyRoomPage() {
  const { code = '' } = useParams<{ code: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const pseudo = usePlayerStore((state) => state.pseudo);

  const { data: lobby, isLoading, isError, refetch } = useLobbyByCode(code);
  const joinLobby = useJoinLobby();
  const leaveLobby = useLeaveLobby();
  const startGame = useStartGame();

  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [joinErrorMessage, setJoinErrorMessage] = useState<string | null>(null);

  const sessionIdParam = searchParams.get('session');
  const sessionId = sessionIdParam ? Number(sessionIdParam) : null;

  // Backend broadcasts GameStarted to Clients.All (every connected client, not just this
  // lobby's group) and the payload carries no lobbyId — there is no way for the front end to
  // verify an incoming GameStarted actually belongs to the lobby currently shown on this page.
  // In practice this only matters if a user has several *different* lobbies open across tabs
  // at once; harmless single-lobby usage is unaffected. Documented rather than worked around
  // with a heuristic that can't be made fully correct without a backend change.
  useLobbyHubEvent('GameStarted', ({ sessionId: startedSessionId }) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('session', String(startedSessionId));
        return next;
      },
      { replace: true }
    );
  });

  const isMember = Boolean(lobby && pseudo && lobby.players.some((player) => player.pseudo === pseudo));
  const isHost = Boolean(lobby && computeIsHost(lobby, pseudo));

  const handleJoin = async (password?: string) => {
    if (!lobby || !pseudo) return;
    setJoinErrorMessage(null);
    try {
      await joinLobby.mutateAsync({ lobbyId: lobby.id, pseudo, password });
      setPasswordDialogOpen(false);
    } catch (error) {
      setJoinErrorMessage(getFrenchErrorMessage(error));
    }
  };

  const handleStart = async () => {
    if (!lobby) return;
    try {
      const session = await startGame.mutateAsync({ lobbyId: lobby.id, gameType: lobby.gameType });
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('session', String(session.id));
          return next;
        },
        { replace: true }
      );
    } catch (error) {
      toast.error(getFrenchErrorMessage(error));
    }
  };

  const handleLeave = async () => {
    if (!lobby || !pseudo) return;
    try {
      await leaveLobby.mutateAsync({ lobbyId: lobby.id, pseudo, lobbyCode: lobby.lobbyCode });
      navigate('/');
    } catch (error) {
      toast.error(getFrenchErrorMessage(error));
    }
  };

  if (isLoading) {
    return (
      <PageContainer className="flex items-center justify-center py-24">
        <Spinner className="size-8" />
      </PageContainer>
    );
  }

  if (isError || !lobby) {
    return (
      <PageContainer className="flex flex-col items-center gap-4 py-24 text-center">
        <AlertTriangle className="size-10 text-danger" aria-hidden="true" />
        <div>
          <h1 className="text-xl font-semibold">Partie introuvable</h1>
          <p className="text-muted-foreground">Cette partie n'existe plus ou le code est invalide.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()}>
            Réessayer
          </Button>
          <Button asChild variant="ghost">
            <Link to="/">Retour à l'accueil</Link>
          </Button>
        </div>
      </PageContainer>
    );
  }

  if (!pseudo) {
    return (
      <PageContainer className="mx-auto max-w-lg space-y-4 py-16">
        <p className="text-center text-muted-foreground">Choisissez un pseudo pour rejoindre cette partie.</p>
        <PseudoGateForm />
      </PageContainer>
    );
  }

  if (sessionId && isMember) {
    if (!isPlayableGameType(lobby.gameType)) {
      return (
        <PageContainer className="py-16 text-center text-muted-foreground">
          Ce type de partie n'est pas encore disponible.
        </PageContainer>
      );
    }
    const GameComponent = GAME_COMPONENTS[lobby.gameType];
    return (
      <Suspense
        fallback={
          <PageContainer className="flex items-center justify-center py-24">
            <Spinner className="size-8" />
          </PageContainer>
        }
      >
        <GameComponent lobby={lobby} sessionId={sessionId} pseudo={pseudo} />
      </Suspense>
    );
  }

  if (!isMember) {
    return (
      <PageContainer className="mx-auto max-w-lg py-16">
        <Card>
          <CardContent className="space-y-4 py-6 text-center">
            <h1 className="text-xl font-semibold">
              Rejoindre <span className="text-gradient-brand">{gameTypeLabel(lobby.gameType)}</span>
            </h1>
            <p className="text-sm text-muted-foreground">
              Partie {lobby.lobbyCode} — {lobby.players.length}/{lobby.maxPlayers} joueurs
            </p>
            {joinErrorMessage && !lobby.isPrivate && <p className="text-sm text-danger">{joinErrorMessage}</p>}
            <Button
              className="w-full"
              loading={joinLobby.isPending}
              onClick={() => (lobby.isPrivate ? setPasswordDialogOpen(true) : handleJoin())}
            >
              Rejoindre cette partie
            </Button>
          </CardContent>
        </Card>
        <JoinPasswordDialog
          open={passwordDialogOpen}
          onOpenChange={setPasswordDialogOpen}
          lobbyCode={lobby.lobbyCode}
          onSubmit={handleJoin}
          submitting={joinLobby.isPending}
          errorMessage={joinErrorMessage}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="py-12">
      <WaitingRoom
        lobby={lobby}
        pseudo={pseudo}
        isHost={isHost}
        onStart={handleStart}
        onLeave={handleLeave}
        starting={startGame.isPending}
        leaving={leaveLobby.isPending}
      />
    </PageContainer>
  );
}
