# 🎮 GamePlatform

> Plateforme de jeux multijoueur en temps réel, créez une partie, invitez vos amis, jouez en direct.

![.NET](https://img.shields.io/badge/.NET-9.0-512BD4?logo=dotnet&logoColor=white)
![SignalR](https://img.shields.io/badge/SignalR-temps%20réel-000000?logo=dotnet&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/Licence-MIT-green.svg)

![Page d'accueil de GamePlatform](docs/screenshots/accueil.png)

## Aperçu

GamePlatform est une plateforme de jeux multijoueur : on choisit un pseudo, on crée ou on rejoint une partie (publique ou privée avec mot de passe), et on joue en direct contre un autre joueur, chaque coup est synchronisé instantanément via SignalR. Deux jeux sont implémentés de bout en bout : le **Morpion** et le **Puissance 4**.

Le projet est composé de deux parties dans ce même dépôt :
- `gameplatform-web/` : le front-end (React 19 + TypeScript)
- `GamePlatform.API` / `GamePlatform.Core` / `GamePlatform.Infrastructure` : le backend (.NET 9)

|                        Puissance 4                        |                     Victoire au Morpion                     |
| :---------------------------------------------------------: | :-------------------------------------------------------: |
| ![Partie de Puissance 4 en cours](docs/screenshots/puissance4.png) | ![Écran de victoire au Morpion](docs/screenshots/morpion-victoire.png) |

## Fonctionnalités

- **Parties publiques ou privées** (protégées par mot de passe) avec lien d'invitation à partager
- **Deux jeux jouables en temps réel** : Morpion et Puissance 4, avec plateau et règles gérés côté serveur
- **Synchronisation instantanée** via SignalR (WebSocket), avec reconnexion automatique et indicateur de connexion visible
- **Interface soignée** : thème clair/sombre, animations, entièrement responsive (mobile compris)
- **Aucune installation lourde côté joueur** : deux serveurs locaux (API + front) suffisent

## Stack technique

**Front-end** (`gameplatform-web/`)
React 19 · TypeScript · Vite 7 · Tailwind CSS v4 · React Router v8 · TanStack Query v5 · Zustand · React Hook Form + Zod · `@microsoft/signalr` · Radix UI · motion (Framer Motion) · sonner

**Backend** (`GamePlatform.API` / `.Core` / `.Infrastructure`)
ASP.NET Core 9 (API REST + Hubs SignalR) · Entity Framework Core 9 · SQLite · architecture en couches (Core → Infrastructure → API)

## Architecture

```mermaid
flowchart LR
    subgraph Client["Navigateur"]
        FE["React 19<br/>Vite · TanStack Query · Zustand"]
    end

    subgraph API["GamePlatform.API (.NET 9)"]
        REST["Contrôleurs REST"]
        Hubs["Hubs SignalR<br/>LobbyHub · GameHub"]
    end

    subgraph Infra["GamePlatform.Infrastructure"]
        Services["Services métier<br/>LobbyService · GameService · Connect4Service"]
        DB[(SQLite<br/>via EF Core)]
    end

    Core["GamePlatform.Core<br/>Entités · Enums · Interfaces"]

    FE <-- "REST (axios)" --> REST
    FE <-- "WebSocket (SignalR)" --> Hubs
    REST --> Services
    Hubs --> Services
    Services --> Core
    Services --> DB
```

`Core` ne dépend de rien ; `Infrastructure` implémente ses interfaces ; `API` consomme les deux et expose REST + SignalR. Aucune dépendance circulaire.

## Sécurité

Quelques points travaillés spécifiquement (pas juste "c'est sécurisé", voici quoi) :

- **Mots de passe des parties privées hachés** (PBKDF2-HMAC-SHA256, sel aléatoire, 600 000 itérations), jamais stockés ni renvoyés en clair par l'API
- **Coups du Morpion validés côté serveur** (tour du joueur, case déjà occupée, gagnant recalculé à partir de l'historique persisté), le client n'est plus jamais pris au mot
- **Contraintes d'entrée appliquées côté serveur** (format du pseudo, type de partie, nombre de joueurs), pas seulement dans les formulaires
- **Aucun secret dans le dépôt** : base de données locale, fichiers `.env`, dossiers de build (`bin/`, `obj/`, `.vs/`, `node_modules/`) tous exclus via `.gitignore`

## Démarrage rapide

### Prérequis

- [.NET 9 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
- [Node.js ≥ 22.22](https://nodejs.org/)

### 1. Cloner le dépôt

```bash
git clone https://github.com/mohamedcherfiuni/GamePlatform.git
cd GamePlatform
```

### 2. Lancer le backend

```bash
cd GamePlatform.API
dotnet run --launch-profile http
```

L'API démarre sur `http://localhost:5208` et crée automatiquement la base SQLite (migrations appliquées au démarrage), rien à configurer.

### 3. Lancer le front-end (dans un second terminal)

```bash
cd gameplatform-web
cp .env.example .env      # PowerShell : Copy-Item .env.example .env
npm install
npm run dev
```

> **Sous Windows, `npm install`/`npm run dev` refusent de s'exécuter dans PowerShell ?**
> C'est la politique d'exécution de scripts de PowerShell, pas un problème du projet. Solution rapide : utilisez `npm.cmd` à la place de `npm` (`npm.cmd install`), ou lancez une fois `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`.

Le site est servi sur `http://localhost:5173`.

### 4. Jouer

Ouvrez `http://localhost:5173` dans deux onglets (ou deux navigateurs), choisissez un pseudo dans chacun, créez une partie dans le premier puis rejoignez-la depuis le second (via la liste des parties publiques, ou un code pour une partie privée).

## Structure du projet

```
GamePlatform/
├── GamePlatform.Core/            Entités, enums, interfaces (aucune dépendance)
├── GamePlatform.Infrastructure/  Services métier, EF Core, migrations
├── GamePlatform.API/             Contrôleurs REST, Hubs SignalR, Program.cs
└── gameplatform-web/             Front-end React (voir son propre README pour le détail)
```

## Limites connues

Assumées, pas des oublis :

- **Pas de système d'authentification** : l'identité d'un joueur est un simple pseudo, cohérent avec le fait qu'il n'y a pas de compte utilisateur dans ce projet
- **SQLite** : adapté au développement/à la démo, pas pensé pour de la charge concurrente en production
- Sur les 8 jeux prévus dans le modèle de données, **seuls le Morpion et le Puissance 4 sont réellement implémentés**

## Licence

Ce projet est sous licence [MIT](LICENSE).
