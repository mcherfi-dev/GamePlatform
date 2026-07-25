using Microsoft.EntityFrameworkCore;
using GamePlatform.Core.Entities;

namespace GamePlatform.Infrastructure.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<Player> Players { get; set; }
        public DbSet<Lobby> Lobbies { get; set; }
        public DbSet<GameSession> GameSessions { get; set; }
        public DbSet<Score> Scores { get; set; }
        public DbSet<GameAction> GameActions { get; set; }
        public DbSet<Connect4Board> Connect4Boards { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Player configuration
            modelBuilder.Entity<Player>()
                .HasKey(p => p.Id);

            modelBuilder.Entity<Player>()
                .HasMany(p => p.Scores)
                .WithOne(s => s.Player)
                .HasForeignKey(s => s.PlayerId)
                .OnDelete(DeleteBehavior.Cascade);

            // Lobby configuration
            modelBuilder.Entity<Lobby>()
                .HasKey(l => l.Id);

            modelBuilder.Entity<Lobby>()
                .HasOne(l => l.Creator)
                .WithMany(p => p.LobbyAsCreator)
                .HasForeignKey(l => l.CreatorId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Lobby>()
                .HasMany(l => l.Players)
                .WithMany()
                .UsingEntity(
                    j => j.HasOne(typeof(Player)).WithMany().HasForeignKey("PlayersId"),
                    j => j.HasOne(typeof(Lobby)).WithMany().HasForeignKey("LobbiesId"));

            modelBuilder.Entity<Lobby>()
                .HasIndex(l => l.LobbyCode)
                .IsUnique();

            // GameSession configuration
            modelBuilder.Entity<GameSession>()
                .HasKey(gs => gs.Id);

            modelBuilder.Entity<GameSession>()
                .HasOne(gs => gs.Lobby)
                .WithMany(l => l.GameSessions)
                .HasForeignKey(gs => gs.LobbyId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<GameSession>()
                .HasOne(gs => gs.Winner)
                .WithMany()
                .HasForeignKey(gs => gs.WinnerId)
                .OnDelete(DeleteBehavior.SetNull);

            // Score configuration
            modelBuilder.Entity<Score>()
                .HasKey(s => s.Id);

            modelBuilder.Entity<Score>()
                .HasIndex(s => new { s.GameType, s.Points })
                .IsDescending(false, true);

            // GameAction configuration
            modelBuilder.Entity<GameAction>()
                .HasKey(ga => ga.Id);

            modelBuilder.Entity<GameAction>()
                .HasOne(ga => ga.GameSession)
                .WithMany(gs => gs.Actions)
                .HasForeignKey(ga => ga.GameSessionId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
