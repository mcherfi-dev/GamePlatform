using GamePlatform.Core.Entities;

namespace GamePlatform.Core.Interfaces
{
    public interface ILobbyService
    {
        Task<Lobby> CreateLobbyAsync(string gameType, string creatorPseudo, int maxPlayers, bool isPrivate, string? password);
        Task<Lobby> JoinLobbyAsync(string lobbyCode, string playerPseudo, string? password = null);
        Task<bool> LeaveLobbyAsync(int lobbyId, string playerPseudo);
        Task<List<Lobby>> GetPublicLobbiesAsync();
        Task<Lobby?> GetLobbyAsync(int lobbyId);
        Task<Lobby?> GetLobbyByCodeAsync(string code);
        Task<bool> DeleteLobbyAsync(int lobbyId);

    }
}
