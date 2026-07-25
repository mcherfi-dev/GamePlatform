import { useNavigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import type { GameProps } from '../shared/GameProps';
import { useConnect4Game } from '@/hooks/useConnect4Game';
import { CONNECT4_COLS } from '@/lib/utils/connect4';
import { Connect4Board } from './Connect4Board';
import { Connect4ColumnPicker } from './Connect4ColumnPicker';
import { GameResultBanner } from '../shared/GameResultBanner';
import { PlayerBadge } from '../shared/PlayerBadge';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

export function Connect4Game({ lobby, sessionId, pseudo }: GameProps) {
  const navigate = useNavigate();
  const game = useConnect4Game({ lobby, sessionId, pseudo });

  const playerOne = lobby.players[0]?.pseudo ?? 'En attente…';
  const playerTwo = lobby.players[1]?.pseudo ?? 'En attente…';

  if (game.loading) {
    return (
      <PageContainer className="flex flex-col items-center gap-3 py-24">
        <Spinner className="size-8" />
        <p className="text-muted-foreground">Chargement de la partie…</p>
      </PageContainer>
    );
  }

  return (
    <PageContainer className="mx-auto max-w-lg space-y-4 py-8">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Quitter
        </Button>
        <h1 className="text-lg font-semibold">Puissance 4</h1>
        <div className="w-16" aria-hidden="true" />
      </div>

      <div className="flex items-center justify-center gap-3">
        <PlayerBadge
          label={playerOne}
          active={game.currentPlayer === 0 && !game.gameEnded}
          colorClassName="bg-rose-500"
        />
        <span className="text-xs text-muted-foreground">vs</span>
        <PlayerBadge
          label={playerTwo}
          active={game.currentPlayer === 1 && !game.gameEnded}
          colorClassName="bg-amber-400"
        />
      </div>

      {game.error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-center text-sm text-danger"
        >
          {game.error}
        </div>
      )}

      {game.gameEnded ? (
        <GameResultBanner
          isDraw={game.isDraw}
          winnerLabel={game.winner?.pseudo ?? null}
          isMe={game.winner?.pseudo === pseudo}
        />
      ) : (
        <p className="text-center text-sm text-muted-foreground">
          {game.isMyTurn ? '✨ À toi de jouer !' : "En attente de ton adversaire…"}
        </p>
      )}

      <Connect4ColumnPicker
        columns={CONNECT4_COLS}
        disabled={!game.isMyTurn || game.gameEnded}
        onPick={game.playColumn}
      />
      <Connect4Board board={game.board} />
    </PageContainer>
  );
}
