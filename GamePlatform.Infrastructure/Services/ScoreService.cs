using GamePlatform.Core.Entities;
using GamePlatform.Core.Interfaces;
using GamePlatform.Core.Enums;
using GamePlatform.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Infrastructure.Services
{
    public class ScoreService : IScoreService
    {
        private readonly ApplicationDbContext _context;

        public ScoreService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> RecordScoreAsync(int playerId, GameType gameType,
            int points, TimeSpan? time)
        {
            var score = new Score
            {
                PlayerId = playerId,
                GameType = gameType,
                Points = points,
                Time = time,
                RecordedAt = DateTime.UtcNow
            };

            _context.Scores.Add(score);
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<List<Score>> GetTopScoresAsync(GameType gameType, int limit = 10)
        {
            return await _context.Scores
                .Include(s => s.Player)
                .Where(s => s.GameType == gameType)
                .OrderByDescending(s => s.Points)
                .ThenBy(s => s.Time ?? TimeSpan.MaxValue)
                .Take(limit)
                .ToListAsync();
        }

        public async Task<List<Score>> GetPlayerScoresAsync(int playerId)
        {
            return await _context.Scores
                .Where(s => s.PlayerId == playerId)
                .OrderByDescending(s => s.RecordedAt)
                .ToListAsync();
        }
    }
}
