# GamePlatform — Web

Front-end de la plateforme de jeu multijoueur en temps réel (Morpion, Puissance 4), consommant l'API `GamePlatform.API` (.NET 9) en REST + SignalR.

## Stack

- **React 19** + **TypeScript** + **Vite 7**
- **Tailwind CSS v4** — design system utilitaire, thèmes clair/sombre
- **React Router v8** (mode déclaratif) — routage `/`, `/lobby/:code`
- **TanStack Query v5** — état serveur (REST), cache, polling intelligent
- **Zustand** — état local persisté (pseudo, thème)
- **React Hook Form + Zod** — formulaires et validation
- **@microsoft/signalr** — connexions temps réel vers `LobbyHub` et `GameHub`
- **Radix UI** (Dialog, Tooltip, Switch) + **motion** — composants accessibles et animations
- **sonner** — notifications

## Prérequis

- Node.js ≥ 22.22
- Le backend `GamePlatform.API` démarré (profil `http`, `http://localhost:5208` par défaut)

## Démarrage

```bash
cp .env.example .env   # ajuster VITE_API_BASE_URL si besoin
npm install
npm run dev
```

L'application tourne sur `http://localhost:5173` — port fixe (`strictPort`), car la politique CORS du backend n'autorise que cette origine exacte.

## Scripts

- `npm run dev` — serveur de développement
- `npm run build` — vérification des types (`tsc -b`) puis build de production
- `npm run lint` — ESLint
- `npm run preview` — sert le build de production en local

## Architecture

```
src/
  realtime/     connexions SignalR (lobby + game), contrat typé, cycle de vie StrictMode-safe
  lib/api/      appels REST typés (axios), mapping d'erreurs en français
  lib/validation/  schémas Zod (pseudo, création/jonction de lobby)
  hooks/        données (TanStack Query) + intégration SignalR côté composants
  stores/       état global persisté (Zustand)
  components/   ui/ (design system), layout/, lobby/, games/
  pages/        HomePage, LobbyRoomPage, NotFoundPage
```

## Notes

- Seuls **Morpion** et **Puissance 4** sont implémentés côté backend ; l'UI ne propose que ces deux jeux même si l'énumération `GameType` en liste davantage.
- La liste des lobbies publics se rafraîchit par polling (le backend ne diffuse pas encore d'événements `LobbyCreated`/`LobbyUpdated` via SignalR) ; les événements sont tout de même écoutés par précaution et fonctionneront sans changement front si le backend les diffuse un jour.
- Le mot de passe d'un lobby privé est retiré de toute réponse API côté client avant d'entrer dans le cache ou le state — le backend le sérialise en clair, c'est une limitation connue non corrigée ici (backend hors périmètre de cette réécriture).
