using GamePlatform.Core.Enums;

namespace GamePlatform.Core.Entities
{
    public class GameSession
    {
        public int Id { get; set; }
        public int LobbyId { get; set; }
        public GameStatus Status { get; set; }
        public int? WinnerId { get; set; }
        public DateTime StartedAt { get; set; }
        public DateTime? EndedAt { get; set; }
        public string GameState { get; set; } = string.Empty;

        // Relations
        public Lobby? Lobby { get; set; }
        public Player? Winner { get; set; }
        public ICollection<GameAction> Actions { get; set; } = new List<GameAction>();
    }
}
