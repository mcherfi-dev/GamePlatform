using GamePlatform.Core.Enums;
using System.Text.Json.Serialization;

namespace GamePlatform.Core.Entities
{
    public class Lobby
    {
        public int Id { get; set; }
        public string LobbyCode { get; set; } = string.Empty;
        public int CreatorId { get; set; }
        public Player? Creator { get; set; }

        // ✅ L'enum sera automatiquement converti en string par JSON
        public GameType GameType { get; set; }

        public LobbyStatus Status { get; set; }
        public int MaxPlayers { get; set; }
        public bool IsPrivate { get; set; }

        /// <summary>
        /// PBKDF2-hashed (see GamePlatform.Infrastructure.Security.LobbyPasswordHasher), never
        /// the raw password. [JsonIgnore] so it can never leak through a Lobby API response.
        /// </summary>
        [JsonIgnore]
        public string? PrivatePasswordHash { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<Player> Players { get; set; } = new();
        public List<GameSession> GameSessions { get; set; } = new();
    }
}
