using Microsoft.AspNetCore.Mvc;
using GamePlatform.Core.Interfaces;
using GamePlatform.Core.Enums;

namespace GamePlatform.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ScoresController : ControllerBase
    {
        private readonly IScoreService _scoreService;

        public ScoresController(IScoreService scoreService)
        {
            _scoreService = scoreService;
        }

        [HttpGet("top/{gameType}")]
        public async Task<ActionResult> GetTopScores(string gameType, int limit = 10)
        {
            try
            {
                var game = Enum.Parse<GameType>(gameType);
                var scores = await _scoreService.GetTopScoresAsync(game, limit);
                return Ok(scores);
            }
            catch
            {
                return BadRequest(new { error = "Invalid game type" });
            }
        }

        [HttpGet("player/{playerId}")]
        public async Task<ActionResult> GetPlayerScores(int playerId)
        {
            var scores = await _scoreService.GetPlayerScoresAsync(playerId);
            return Ok(scores);
        }

        [HttpPost]
        public async Task<ActionResult> RecordScore([FromBody] RecordScoreRequest request)
        {
            try
            {
                var game = Enum.Parse<GameType>(request.GameType);
                var success = await _scoreService.RecordScoreAsync(
                    request.PlayerId,
                    game,
                    request.Points,
                    request.Time.HasValue ? TimeSpan.FromSeconds(request.Time.Value) : null
                );

                return success ? Ok() : BadRequest();
            }
            catch
            {
                return BadRequest(new { error = "Invalid game type" });
            }
        }
    }

    public class RecordScoreRequest
    {
        public int PlayerId { get; set; }
        public string GameType { get; set; } = string.Empty;
        public int Points { get; set; }
        public double? Time { get; set; }
    }
}
