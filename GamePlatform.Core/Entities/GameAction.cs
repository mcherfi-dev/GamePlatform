namespace GamePlatform.Core.Entities
{
    public class GameAction
    {
        public int Id { get; set; }
        public int GameSessionId { get; set; }
        public int PlayerId { get; set; }
        public string ActionType { get; set; } = string.Empty;
        public string ActionData { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Relations
        public GameSession? GameSession { get; set; }
        public Player? Player { get; set; }
    }
}
