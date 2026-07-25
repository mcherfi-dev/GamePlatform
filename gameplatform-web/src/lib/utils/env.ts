const rawBaseUrl = import.meta.env.VITE_API_BASE_URL;

if (!rawBaseUrl) {
  throw new Error(
    "VITE_API_BASE_URL n'est pas défini. Copiez .env.example vers .env et renseignez l'URL de l'API GamePlatform."
  );
}

/** Backend origin, no trailing slash (e.g. http://localhost:5208). */
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

/** REST base (GamePlatform.API controllers all live under /api). */
export const API_URL = `${API_BASE_URL}/api`;

/** SignalR hubs base (mapped under /hubs in Program.cs). */
export const HUB_BASE_URL = `${API_BASE_URL}/hubs`;
