import { useNavigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import type { GameProps } from '../shared/GameProps';
import { useTicTacToeGame } from '@/hooks/useTicTacToeGame';
import { TicTacToeBoard } from './TicTacToeBoard';
import { GameResultBanner } from '../shared/GameResultBanner';
import { PlayerBadge } from '../shared/PlayerBadge';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';

export function TicTacToeGame({ lobby, sessionId, pseudo }: GameProps) {
  const navigate = useNavigate();
  const game = useTicTacToeGame({ lobby, sessionId, pseudo });

  return (
    <PageContainer className="mx-auto max-w-md space-y-4 py-8">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Quitter
        </Button>
        <h1 className="text-lg font-semibold">Morpion</h1>
        <div className="w-16" aria-hidden="true" />
      </div>

      <div className="flex items-center justify-center gap-3">
        <PlayerBadge label={`Toi (${game.mySymbol})`} active={game.isMyTurn && !game.gameOver} />
        <span className="text-xs text-muted-foreground">vs</span>
        <PlayerBadge
          label={`${game.opponentName ?? 'Adversaire'} (${game.opponentSymbol})`}
          active={!game.isMyTurn && !game.gameOver}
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

      {game.gameOver ? (
        <GameResultBanner isDraw={game.isDraw} winnerLabel={game.winnerLabel} isMe={game.winnerLabel === pseudo} />
      ) : (
        <p className="text-center text-sm text-muted-foreground">
          {game.isMyTurn ? '✨ À toi de jouer !' : "En attente de ton adversaire…"}
        </p>
      )}

      <TicTacToeBoard board={game.board} onPlay={game.playCell} disabled={!game.isMyTurn || game.gameOver} />
    </PageContainer>
  );
}
