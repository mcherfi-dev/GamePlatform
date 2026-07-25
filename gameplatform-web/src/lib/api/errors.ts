import { isAxiosError } from 'axios';

/**
 * Fixed French copy per HTTP status. Deliberately never surfaces `error.response.data.error`
 * verbatim — the backend's raw exception messages are English/inconsistent, and echoing them
 * would also blindly forward any text a future backend change might interpolate from user input.
 */
const STATUS_MESSAGES: Record<number, string> = {
  400: 'Requête invalide. Vérifiez les informations saisies.',
  401: 'Mot de passe incorrect.',
  404: "Introuvable — cette partie n'existe plus.",
  409: 'Cette action n’est plus possible (partie déjà pleine ou déjà commencée).',
  500: 'Le serveur a rencontré un problème. Réessayez dans un instant.',
};

const FALLBACK_MESSAGE = 'Une erreur est survenue. Réessayez dans un instant.';
const NETWORK_MESSAGE = "Impossible de joindre le serveur. Vérifiez que l'API est démarrée.";

export function getFrenchErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (!error.response) return NETWORK_MESSAGE;
    return STATUS_MESSAGES[error.response.status] ?? FALLBACK_MESSAGE;
  }
  return FALLBACK_MESSAGE;
}
