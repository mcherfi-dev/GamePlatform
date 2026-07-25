namespace GamePlatform.API.Controllers
{
    /// <summary>
    /// Single source of truth for playable GameTypes and their lobby-size rules — the GameType
    /// enum (Core) has 8 values, only these are actually implemented. Consumed by GamesController
    /// (advertises to the client) and LobbiesController (enforces server-side on lobby creation,
    /// since a direct API call could otherwise bypass the front end's own dropdown/clamping).
    /// </summary>
    internal static class GameCatalog
    {
        public static readonly IReadOnlyList<string> PlayableGameTypes = new[] { "Morpion", "Puissance4" };

        public static readonly IReadOnlyDictionary<string, (int Min, int Max)> Rules =
            new Dictionary<string, (int Min, int Max)>
            {
                ["Morpion"] = (2, 2),
                ["Puissance4"] = (2, 2),
            };
    }
}
