using GamePlatform.Core.Enums;

namespace GamePlatform.Core.Entities
{
    public class Score
    {
        public int Id { get; set; }
        public int PlayerId { get; set; }
        public GameType GameType { get; set; }
        public int Points { get; set; }
        public TimeSpan? Time { get; set; }
        public DateTime RecordedAt { get; set; } = DateTime.UtcNow;

        // Relation
        public Player? Player { get; set; }
    }
}
