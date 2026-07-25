namespace GamePlatform.Core.Entities
{
    public class Player
    {
        public int Id { get; set; }
        public string Pseudo { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Relations (à remplir plus tard)
        public ICollection<Lobby> LobbyAsCreator { get; set; } = new List<Lobby>();
        public ICollection<Score> Scores { get; set; } = new List<Score>();
    }
}
