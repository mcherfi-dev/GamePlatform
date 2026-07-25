using Microsoft.AspNetCore.SignalR;

namespace GamePlatform.API.Hubs
{
    public class LobbyHub : Hub
    {
        public async Task GetActiveLobbies()
        {
            await Clients.Caller.SendAsync("LobbiesUpdated", new List<object>());
        }

        public async Task SubscribeToLobbies()
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, "lobbies");
        }

        public async Task StartGame(int lobbyId, int sessionId)
        {
            await Clients.All.SendAsync("GameStarted", new { sessionId });
        }
    }
}
