using GamePlatform.Core.Entities;

namespace GamePlatform.Core.Interfaces
{
    /// <summary>
    /// Real-time lobby notifications. Defined here (Core) and implemented in GamePlatform.API
    /// (where SignalR/IHubContext actually live) so Infrastructure can push events without
    /// referencing API — same Core-interface/Infrastructure-consumes/API-implements pattern
    /// already used by ILobbyService itself.
    /// </summary>
    public interface ILobbyNotifier
    {
        Task NotifyLobbyCreatedAsync(Lobby lobby);
        Task NotifyPlayerJoinedAsync(string lobbyCode, string playerPseudo);
        Task NotifyLobbyUpdatedAsync(int lobbyId);
    }
}
