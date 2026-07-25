import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Lock, Swords } from 'lucide-react';
import { usePlayerStore } from '@/stores/usePlayerStore';
import { useGameRules, useGameTypes } from '@/hooks/useGameCatalog';
import { useCreateLobby } from '@/hooks/useLobbyMutations';
import { gameTypeLabel } from '@/types/domain';
import { createLobbySchema, type CreateLobbyFormValues } from '@/lib/validation/lobby';
import { getFrenchErrorMessage } from '@/lib/api/errors';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';

export function CreateLobbyForm() {
  const pseudo = usePlayerStore((state) => state.pseudo);
  const navigate = useNavigate();
  const { data: gameTypes = [] } = useGameTypes();
  const { data: gameRules = {} } = useGameRules();
  const createLobby = useCreateLobby();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors },
  } = useForm<CreateLobbyFormValues>({
    resolver: zodResolver(createLobbySchema),
    defaultValues: { gameType: '', maxPlayers: 2, isPrivate: false, password: '' },
  });

  const gameType = watch('gameType');
  const isPrivate = watch('isPrivate');
  const rules = gameRules[gameType];

  useEffect(() => {
    if (!gameType && gameTypes.length > 0) {
      setValue('gameType', gameTypes[0]);
    }
  }, [gameType, gameTypes, setValue]);

  useEffect(() => {
    if (rules) setValue('maxPlayers', rules.min);
    // Only clamp when the selected game changes, not on every rules object identity change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameType]);

  const onSubmit = handleSubmit(async (values) => {
    if (!pseudo) {
      toast.error('Choisissez un pseudo avant de créer une partie.');
      return;
    }
    try {
      const lobby = await createLobby.mutateAsync({
        gameType: values.gameType,
        creatorPseudo: pseudo,
        maxPlayers: values.maxPlayers,
        isPrivate: values.isPrivate,
        password: values.isPrivate ? values.password : undefined,
      });
      navigate(`/lobby/${lobby.lobbyCode}`);
    } catch (error) {
      toast.error(getFrenchErrorMessage(error));
    }
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Swords className="size-5 text-primary" aria-hidden="true" />
          Créer une partie
        </CardTitle>
        <CardDescription>Choisissez un jeu et invitez vos amis.</CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <Label htmlFor="gameType">Jeu</Label>
            <Select id="gameType" {...register('gameType')}>
              {gameTypes.map((type) => (
                <option key={type} value={type}>
                  {gameTypeLabel(type)}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-3">
            <Label htmlFor="maxPlayers">Joueurs max {rules ? `(${rules.min}–${rules.max})` : ''}</Label>
            <Input
              id="maxPlayers"
              type="number"
              min={rules?.min ?? 2}
              max={rules?.max ?? 8}
              {...register('maxPlayers', { valueAsNumber: true })}
            />
            {errors.maxPlayers && <p className="text-xs text-danger">{errors.maxPlayers.message}</p>}
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <div className="flex items-center gap-2">
              <Lock className="size-4 text-muted-foreground" aria-hidden="true" />
              <div>
                <Label htmlFor="isPrivate">Partie privée</Label>
                <p className="text-xs text-muted-foreground">Protégée par un mot de passe</p>
              </div>
            </div>
            <Controller
              control={control}
              name="isPrivate"
              render={({ field }) => (
                <Switch id="isPrivate" checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>

          {isPrivate && (
            <div className="animate-fade-in space-y-3">
              <Label htmlFor="password">Mot de passe</Label>
              <Input id="password" type="password" autoComplete="new-password" {...register('password')} />
              {errors.password && <p className="text-xs text-danger">{errors.password.message}</p>}
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" loading={createLobby.isPending} disabled={!gameType}>
            Créer la partie
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
