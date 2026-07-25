using GamePlatform.Core.Entities;
using GamePlatform.Core.Enums;

namespace GamePlatform.Core.Interfaces
{
    public interface IScoreService
    {
        Task<bool> RecordScoreAsync(int playerId, GameType gameType, int points, TimeSpan? time);
        Task<List<Score>> GetTopScoresAsync(GameType gameType, int limit = 10);
        Task<List<Score>> GetPlayerScoresAsync(int playerId);
    }
}
