using GamePlatform.Core.Entities;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GamePlatform.Core.Entities
{
    public class Connect4Board
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int GameSessionId { get; set; }

        [ForeignKey(nameof(GameSessionId))]
        public GameSession? GameSession { get; set; }

        // Grille 6x7 : -1 = vide, 1 = joueur 1, 2 = joueur 2
        [Required]
        public int[] Board { get; set; } = new int[42]; // 6 * 7

        public int CurrentPlayerIndex { get; set; } = 0; // 0 ou 1

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}