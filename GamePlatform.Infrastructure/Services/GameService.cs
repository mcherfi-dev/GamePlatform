using GamePlatform.Core.Entities;
using GamePlatform.Core.Interfaces;
using GamePlatform.Core.Enums;
using GamePlatform.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Infrastructure.Services
{
    public class GameService : IGameService
    {
        private readonly ApplicationDbContext _context;

        public GameService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<GameSession> StartGameAsync(int lobbyId)
        {
            var lobby = await _context.Lobbies.FirstOrDefaultAsync(l => l.Id == lobbyId);
            if (lobby == null)
                throw new InvalidOperationException("Lobby not found");

            var session = new GameSession
            {
                LobbyId = lobbyId,
                Status = GameStatus.InProgress,
                StartedAt = DateTime.UtcNow,
                Actions = new List<GameAction>()
            };

            lobby.Status = LobbyStatus.GameStarted;
            _context.GameSessions.Add(session);
            await _context.SaveChangesAsync();

            return session;
        }

        public async Task<bool> EndGameAsync(int sessionId, int? winnerId)
        {
            var session = await _context.GameSessions.FirstOrDefaultAsync(s => s.Id == sessionId);
            if (session == null)
                return false;

            session.Status = GameStatus.Finished;
            session.WinnerId = winnerId;
            session.EndedAt = DateTime.UtcNow;

            var lobby = await _context.Lobbies.FirstOrDefaultAsync(l => l.Id == session.LobbyId);
            if (lobby != null)
            {
                lobby.Status = LobbyStatus.Finished;
            }

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> RecordActionAsync(int sessionId, int playerId,
            string actionType, string actionData)
        {
            var session = await _context.GameSessions.FirstOrDefaultAsync(s => s.Id == sessionId);
            if (session == null)
                return false;

            var action = new GameAction
            {
                GameSessionId = sessionId,
                PlayerId = playerId,
                ActionType = actionType,
                ActionData = actionData,
                CreatedAt = DateTime.UtcNow
            };

            _context.GameActions.Add(action);
            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<List<GameAction>> GetGameActionsAsync(int sessionId)
        {
            return await _context.GameActions
                .Where(a => a.GameSessionId == sessionId)
                .OrderBy(a => a.CreatedAt)
                .ToListAsync();
        }
    }
}
