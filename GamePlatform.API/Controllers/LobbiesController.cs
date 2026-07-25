using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Mvc;
using GamePlatform.Core.Interfaces;
using GamePlatform.Core.Entities;

namespace GamePlatform.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LobbiesController : ControllerBase
    {
        private static readonly Regex PseudoPattern = new(@"^[\p{L}\p{N} _-]+$", RegexOptions.Compiled);

        private readonly ILobbyService _lobbyService;

        public LobbiesController(ILobbyService lobbyService)
        {
            _lobbyService = lobbyService;
        }

        private static bool IsValidPseudo(string? pseudo)
        {
            if (string.IsNullOrWhiteSpace(pseudo)) return false;
            var trimmed = pseudo.Trim();
            return trimmed.Length is >= 2 and <= 20 && PseudoPattern.IsMatch(trimmed);
        }

        [HttpPost]
        public async Task<ActionResult<Lobby>> CreateLobby([FromBody] CreateLobbyRequest request)
        {
            if (!IsValidPseudo(request.CreatorPseudo))
                return BadRequest(new { error = "CreatorPseudo must be 2-20 characters (letters, numbers, spaces, - and _)" });

            if (string.IsNullOrWhiteSpace(request.GameType) || !GameCatalog.PlayableGameTypes.Contains(request.GameType))
                return BadRequest(new { error = $"GameType must be one of: {string.Join(", ", GameCatalog.PlayableGameTypes)}" });

            var rules = GameCatalog.Rules[request.GameType];
            if (request.MaxPlayers < rules.Min || request.MaxPlayers > rules.Max)
                return BadRequest(new { error = $"MaxPlayers for {request.GameType} must be between {rules.Min} and {rules.Max}" });

            if (request.IsPrivate && string.IsNullOrWhiteSpace(request.Password))
                return BadRequest(new { error = "Password is required for private lobbies" });

            try
            {
                var lobby = await _lobbyService.CreateLobbyAsync(
                    request.GameType,
                    request.CreatorPseudo,
                    request.MaxPlayers,
                    request.IsPrivate,
                    request.Password
                );
                return CreatedAtAction(nameof(GetLobby), new { id = lobby.Id }, lobby);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Lobby>> GetLobby(int id)
        {
            try
            {
                var lobby = await _lobbyService.GetLobbyAsync(id);
                if (lobby == null)
                    return NotFound();

                return Ok(lobby);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("public")]
        public async Task<ActionResult<List<Lobby>>> GetPublicLobbies()
        {
            try
            {
                var lobbies = await _lobbyService.GetPublicLobbiesAsync();
                return Ok(lobbies);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpGet("code/{code}")]
        public async Task<ActionResult<Lobby>> GetLobbyByCode(string code)
        {
            try
            {
                var lobby = await _lobbyService.GetLobbyByCodeAsync(code);
                if (lobby == null)
                    return NotFound();

                return Ok(lobby);
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpPost("{id}/join")]
        public async Task<ActionResult<Lobby>> JoinLobby(int id, [FromBody] JoinLobbyRequest request)
        {
            if (!IsValidPseudo(request.PlayerPseudo))
                return BadRequest(new { error = "PlayerPseudo must be 2-20 characters (letters, numbers, spaces, - and _)" });

            try
            {
                var lobby = await _lobbyService.GetLobbyAsync(id);
                if (lobby == null)
                    return NotFound();

                var updated = await _lobbyService.JoinLobbyAsync(
                    lobby.LobbyCode,
                    request.PlayerPseudo,
                    request.Password
                );

                return Ok(updated);
            }
            catch (UnauthorizedAccessException)
            {
                return Unauthorized(new { error = "Invalid password" });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { error = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpPost("{id}/leave")]
        public async Task<ActionResult> LeaveLobby(int id, [FromBody] LeaveLobbyRequest request)
        {
            if (!IsValidPseudo(request.PlayerPseudo))
                return BadRequest(new { error = "PlayerPseudo must be 2-20 characters (letters, numbers, spaces, - and _)" });

            try
            {
                var success = await _lobbyService.LeaveLobbyAsync(id, request.PlayerPseudo);
                if (!success)
                    return NotFound();

                return Ok(new { deleted = true });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

    }

    public class CreateLobbyRequest
    {
        public string GameType { get; set; } = string.Empty;
        public string CreatorPseudo { get; set; } = string.Empty;
        public int MaxPlayers { get; set; }
        public bool IsPrivate { get; set; }
        public string? Password { get; set; }
    }

    public class JoinLobbyRequest
    {
        public string PlayerPseudo { get; set; } = string.Empty;
        public string? Password { get; set; }
    }

    public class LeaveLobbyRequest
    {
        public string PlayerPseudo { get; set; } = string.Empty;
    }
}
