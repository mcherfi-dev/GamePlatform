import { z } from 'zod';

/**
 * The backend has zero constraints on Player.Pseudo (no HasMaxLength/regex anywhere in
 * ApplicationDbContext or LobbyService) — this is the only real enforcement of pseudo shape
 * anywhere in the stack, so it's not just a UX nicety.
 */
export const pseudoSchema = z
  .string()
  .trim()
  .min(2, 'Le pseudo doit contenir au moins 2 caractères.')
  .max(20, 'Le pseudo ne peut pas dépasser 20 caractères.')
  .regex(/^[\p{L}\p{N} _-]+$/u, 'Lettres, chiffres, espaces, "-" et "_" uniquement.');
