using GamePlatform.Core.Entities;
using GamePlatform.Core.Interfaces;
using GamePlatform.Core.Enums;
using GamePlatform.Infrastructure.Data;
using GamePlatform.Infrastructure.Security;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Infrastructure.Services
{
    public class LobbyService : ILobbyService
    {
        private readonly ApplicationDbContext _context;
        private readonly ILobbyNotifier _notifier;

        public LobbyService(ApplicationDbContext context, ILobbyNotifier notifier)
        {
            _context = context;
            _notifier = notifier;
        }

        public async Task<Lobby> CreateLobbyAsync(string gameType, string creatorPseudo,
            int maxPlayers, bool isPrivate, string? password)
        {
            var player = await _context.Players.FirstOrDefaultAsync(p => p.Pseudo == creatorPseudo);
            if (player == null)
            {
                player = new Player { Pseudo = creatorPseudo, CreatedAt = DateTime.UtcNow };
                _context.Players.Add(player);
                await _context.SaveChangesAsync();
            }

            var lobby = new Lobby
            {
                LobbyCode = GenerateUniqueLobbyCode(),
                CreatorId = player.Id,
                Creator = player,
                GameType = Enum.Parse<GameType>(gameType),  // ✅ Parse string en enum
                Status = LobbyStatus.WaitingForPlayers,
                MaxPlayers = maxPlayers,
                IsPrivate = isPrivate,
                PrivatePasswordHash = isPrivate && !string.IsNullOrEmpty(password)
                    ? LobbyPasswordHasher.Hash(password)
                    : null,
                CreatedAt = DateTime.UtcNow,
                Players = new List<Player> { player }
            };

            _context.Lobbies.Add(lobby);
            await _context.SaveChangesAsync();

            await _notifier.NotifyLobbyCreatedAsync(lobby);

            return lobby;
        }

        public async Task<Lobby> JoinLobbyAsync(string lobbyCode, string playerPseudo, string? password = null)
        {
            var lobby = await _context.Lobbies
                .Include(l => l.Creator)
                .Include(l => l.Players)
                .FirstOrDefaultAsync(l => l.LobbyCode == lobbyCode);

            if (lobby == null)
                throw new InvalidOperationException("Lobby not found");

            if (lobby.IsPrivate && !LobbyPasswordHasher.Verify(password, lobby.PrivatePasswordHash))
                throw new UnauthorizedAccessException("Invalid password");

            if (lobby.Players.Count >= lobby.MaxPlayers)
                throw new InvalidOperationException("Lobby is full");

            var player = await _context.Players.FirstOrDefaultAsync(p => p.Pseudo == playerPseudo);
            if (player == null)
            {
                player = new Player { Pseudo = playerPseudo, CreatedAt = DateTime.UtcNow };
                _context.Players.Add(player);
                await _context.SaveChangesAsync();
            }

            if (!lobby.Players.Any(p => p.Id == player.Id))
            {
                lobby.Players.Add(player);
                await _context.SaveChangesAsync();
                await _notifier.NotifyPlayerJoinedAsync(lobby.LobbyCode, player.Pseudo);
            }

            return lobby;
        }

        public async Task<bool> LeaveLobbyAsync(int lobbyId, string playerPseudo)
        {
            var lobby = await _context.Lobbies
                .Include(l => l.Players)
                .FirstOrDefaultAsync(l => l.Id == lobbyId);

            if (lobby == null)
                return false;

            var player = lobby.Players.FirstOrDefault(p => p.Pseudo == playerPseudo);
            if (player == null)
                return true;

            if (lobby.CreatorId == player.Id)
            {
                _context.Lobbies.Remove(lobby);
                await _context.SaveChangesAsync();
                await _notifier.NotifyLobbyUpdatedAsync(lobbyId);
                return true;
            }

            lobby.Players.Remove(player);
            await _context.SaveChangesAsync();
            await _notifier.NotifyLobbyUpdatedAsync(lobbyId);
            return true;
        }

        public async Task<bool> DeleteLobbyAsync(int lobbyId)
        {
            var lobby = await _context.Lobbies.FirstOrDefaultAsync(l => l.Id == lobbyId);
            if (lobby == null) return false;

            _context.Lobbies.Remove(lobby);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<List<Lobby>> GetPublicLobbiesAsync()
        {
            return await _context.Lobbies
                .AsNoTracking()
                .Include(l => l.Creator)
                .Include(l => l.Players)
                .Where(l => !l.IsPrivate && l.Status == LobbyStatus.WaitingForPlayers)
                .ToListAsync();
        }

        public async Task<Lobby?> GetLobbyAsync(int lobbyId)
        {
            return await _context.Lobbies
                .AsNoTracking()
                .Include(l => l.Creator)
                .Include(l => l.Players)
                .FirstOrDefaultAsync(l => l.Id == lobbyId);
        }

        public async Task<Lobby?> GetLobbyByCodeAsync(string code)
        {
            return await _context.Lobbies
                .AsNoTracking()
                .Include(l => l.Creator)
                .Include(l => l.Players)
                .FirstOrDefaultAsync(l => l.LobbyCode == code);
        }

        private string GenerateUniqueLobbyCode()
        {
            string code;
            do
            {
                code = Guid.NewGuid().ToString().Substring(0, 8).ToUpper();
            } while (_context.Lobbies.Any(l => l.LobbyCode == code));

            return code;
        }
    }
}
