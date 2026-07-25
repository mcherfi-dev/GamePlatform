import { AnimatePresence, motion } from 'motion/react';
import { Users2 } from 'lucide-react';
import { usePublicLobbies } from '@/hooks/usePublicLobbies';
import { LobbyCard } from './LobbyCard';
import { Skeleton } from '@/components/ui/skeleton';

export function PublicLobbyList() {
  const { data: lobbies, isLoading, isError } = usePublicLobbies();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-40" />
        ))}
      </div>
    );
  }

  if (isError) {
    return <p className="text-sm text-danger">Impossible de charger les parties disponibles.</p>;
  }

  if (!lobbies || lobbies.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground">
        <Users2 className="size-8" aria-hidden="true" />
        <p>Aucune partie publique pour le moment.</p>
        <p className="text-xs">Créez-en une pour commencer à jouer !</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence mode="popLayout">
        {lobbies.map((lobby) => (
          <motion.div
            key={lobby.id}
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            <LobbyCard lobby={lobby} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
