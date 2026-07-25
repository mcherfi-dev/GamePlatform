import { PageContainer } from '@/components/layout/PageContainer';
import { PseudoGateForm } from '@/components/lobby/PseudoGateForm';
import { CreateLobbyForm } from '@/components/lobby/CreateLobbyForm';
import { JoinByCodeForm } from '@/components/lobby/JoinByCodeForm';
import { PublicLobbyList } from '@/components/lobby/PublicLobbyList';

export function HomePage() {
  return (
    <PageContainer className="space-y-8">
      <section className="animate-fade-in space-y-2 text-center sm:text-left">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Jouez en ligne, <span className="text-gradient-brand">en temps réel</span>
        </h1>
        <p className="text-muted-foreground">Une plateforme de jeux multijoueur entre amis, en quelques clics.</p>
      </section>

      <PseudoGateForm />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CreateLobbyForm />
        <JoinByCodeForm />
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Parties publiques</h2>
        <PublicLobbyList />
      </section>
    </PageContainer>
  );
}
