using GamePlatform.Core.Entities;
using GamePlatform.Core.Interfaces;
using Microsoft.AspNetCore.SignalR;

namespace GamePlatform.API.Hubs
{
    /// <summary>
    /// Concrete, SignalR-coupled implementation of ILobbyNotifier (Core). Broadcasts to
    /// Clients.All, not a group — SubscribeToLobbies' "lobbies" group is never joined by the
    /// front end, so a group-scoped broadcast would reach nobody.
    /// </summary>
    public class SignalRLobbyNotifier : ILobbyNotifier
    {
        private readonly IHubContext<LobbyHub> _hubContext;

        public SignalRLobbyNotifier(IHubContext<LobbyHub> hubContext)
        {
            _hubContext = hubContext;
        }

        public async Task NotifyLobbyCreatedAsync(Lobby lobby)
        {
            Console.WriteLine($"[LobbyNotifier] Broadcasting LobbyCreated for {lobby.LobbyCode} ({lobby.GameType})");
            // SignalR's JSON protocol is independent from MVC's AddJsonOptions — enums must be
            // .ToString()'d explicitly or they'd serialize as numbers (see PlayConnect4Move for
            // the same precedent with Connect4Result).
            await _hubContext.Clients.All.SendAsync("LobbyCreated", new
            {
                gameType = lobby.GameType.ToString(),
                creatorPseudo = lobby.Creator?.Pseudo ?? string.Empty,
                maxPlayers = lobby.MaxPlayers
            });
        }

        public async Task NotifyPlayerJoinedAsync(string lobbyCode, string playerPseudo)
        {
            Console.WriteLine($"[LobbyNotifier] Broadcasting PlayerJoinedLobby: {playerPseudo} -> {lobbyCode}");
            await _hubContext.Clients.All.SendAsync("PlayerJoinedLobby", new { lobbyCode, playerPseudo });
        }

        public async Task NotifyLobbyUpdatedAsync(int lobbyId)
        {
            Console.WriteLine($"[LobbyNotifier] Broadcasting LobbyUpdated for lobby {lobbyId}");
            await _hubContext.Clients.All.SendAsync("LobbyUpdated", new { lobbyId });
        }
    }
}
