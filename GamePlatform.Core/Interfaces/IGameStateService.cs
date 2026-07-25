using GamePlatform.Core.Entities;

namespace GamePlatform.Core.Interfaces
{
    public interface IGameStateService
    {
        // Lobbies
        Lobby CreateLobby(string gameType, string creatorPseudo, int maxPlayers, bool isPrivate, string password);
        Lobby JoinLobby(string lobbyCode, string playerPseudo, string? password = null);
        void LeaveLobby(int lobbyId, string playerPseudo);
        List<Lobby> GetActiveLobbies();
        Lobby GetLobby(int lobbyId);

        // Sessions
        GameSession StartGameSession(int lobbyId);
        void UpdateGameState(int sessionId, object gameState);
        object GetGameState(int sessionId);
        void EndGameSession(int sessionId, int? winnerId);

        // Events
        event Action<Lobby>? OnLobbyUpdated;
        event Action<GameSession>? OnGameStateUpdated;
    }
}
