using Microsoft.AspNetCore.Mvc;
using GamePlatform.Core.Interfaces;
using GamePlatform.Core.Enums;

namespace GamePlatform.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class GamesController : ControllerBase
    {
        private readonly IGameService _gameService;
        private readonly IConnect4Service _connect4Service;

        public GamesController(IGameService gameService, IConnect4Service connect4Service)
        {
            _gameService = gameService;
            _connect4Service = connect4Service;
        }

        [HttpPost("start")]
        public async Task<ActionResult> StartGame([FromBody] StartGameRequest request)
        {
            try
            {
                // Validation stricte
                if (request == null || request.LobbyId <= 0)
                {
                    return BadRequest(new { error = "LobbyId is required and must be positive" });
                }

                if (string.IsNullOrWhiteSpace(request.GameType))
                {
                    return BadRequest(new { error = "GameType is required" });
                }

                var session = await _gameService.StartGameAsync(request.LobbyId);

                // Initialiser le plateau Puissance 4 si c'est ce jeu
                if (request.GameType == "Puissance4")
                {
                    await _connect4Service.InitializeBoardAsync(session.Id);
                }

                return Ok(session);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[ERROR] StartGame: {ex.Message}");
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpPost("connect4/move")]
        public async Task<ActionResult> PlayConnect4Move([FromBody] Connect4MoveRequest request)
        {
            try
            {
                if (request == null || request.SessionId <= 0 || request.Column < 0)
                {
                    return BadRequest(new { error = "Invalid request parameters" });
                }

                var moveResult = await _connect4Service.PlayMoveAsync(
                    request.SessionId,
                    request.PlayerId,
                    request.Column
                );

                var board = await _connect4Service.GetBoardAsync(request.SessionId);

                if (board == null)
                {
                    return BadRequest(new { error = "Board not found" });
                }

                return Ok(new
                {
                    result = moveResult.result.ToString(),
                    winnerId = moveResult.winnerId,
                    board = board.Board,
                    currentPlayer = board.CurrentPlayerIndex
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[ERROR] PlayConnect4Move: {ex.Message}");
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("connect4/board/{sessionId}")]
        public async Task<ActionResult> GetConnect4Board(int sessionId)
        {
            try
            {
                if (sessionId <= 0)
                {
                    return BadRequest(new { error = "Invalid sessionId" });
                }

                var board = await _connect4Service.GetBoardAsync(sessionId);

                if (board == null)
                {
                    return NotFound(new { error = "Board not found" });
                }

                return Ok(board);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[ERROR] GetConnect4Board: {ex.Message}");
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("types")]
        public ActionResult<List<string>> GetAvailableGames()
        {
            return Ok(GameCatalog.PlayableGameTypes.ToList());
        }

        [HttpGet("rules")]
        public ActionResult<Dictionary<string, object>> GetGameRules()
        {
            var rules = GameCatalog.Rules.ToDictionary(
                kv => kv.Key,
                kv => (object)new { min = kv.Value.Min, max = kv.Value.Max });
            return Ok(rules);
        }
    }

    public class StartGameRequest
    {
        public int LobbyId { get; set; }
        public string GameType { get; set; } = string.Empty;  // ✅ CORRECTION : pas de ? (requis)
    }

    public class Connect4MoveRequest
    {
        public int SessionId { get; set; }
        public int PlayerId { get; set; }
        public int Column { get; set; }
    }
}
