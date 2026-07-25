import { z } from 'zod';

export const createLobbySchema = z
  .object({
    gameType: z.string().min(1, 'Choisissez un jeu.'),
    // Not z.coerce: the form reads this via RHF's `valueAsNumber`, so a real number always
    // reaches this schema — coercing here would also widen the resolver's input type to
    // `unknown` and break useForm<CreateLobbyFormValues>()'s type inference.
    maxPlayers: z.number().int().min(2, 'Minimum 2 joueurs.').max(8, 'Maximum 8 joueurs.'),
    isPrivate: z.boolean(),
    password: z.string().max(50, '50 caractères maximum.').optional(),
  })
  .refine((data) => !data.isPrivate || (data.password?.trim().length ?? 0) > 0, {
    message: 'Un mot de passe est requis pour une partie privée.',
    path: ['password'],
  });

export type CreateLobbyFormValues = z.infer<typeof createLobbySchema>;

export const joinPasswordSchema = z.object({
  password: z.string().min(1, 'Mot de passe requis.').max(50),
});

export type JoinPasswordFormValues = z.infer<typeof joinPasswordSchema>;

export const lobbyCodeSchema = z
  .string()
  .trim()
  .min(1, 'Entrez un code de partie.')
  .transform((value) => value.toUpperCase());

export const joinByCodeSchema = z.object({ code: lobbyCodeSchema });
export type JoinByCodeFormValues = z.infer<typeof joinByCodeSchema>;
