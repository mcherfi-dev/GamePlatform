using GamePlatform.Core.Entities;

namespace GamePlatform.Core.Interfaces
{
    public interface IGameService
    {
        Task<GameSession> StartGameAsync(int lobbyId);
        Task<bool> EndGameAsync(int sessionId, int? winnerId);
        Task<bool> RecordActionAsync(int sessionId, int playerId, string actionType, string actionData);
        Task<List<GameAction>> GetGameActionsAsync(int sessionId);
    }
}
