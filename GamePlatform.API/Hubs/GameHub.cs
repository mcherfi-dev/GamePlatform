using System.Text.Json;
using GamePlatform.Core.Entities;
using GamePlatform.Core.Enums;
using GamePlatform.Core.Interfaces;
using GamePlatform.Infrastructure.Data;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.API.Hubs
{
    public class GameHub : Hub
    {
        private const string MorpionActionType = "MorpionMove";

        private static readonly int[][] WinningLines =
        {
            new[] { 0, 1, 2 }, new[] { 3, 4, 5 }, new[] { 6, 7, 8 },
            new[] { 0, 3, 6 }, new[] { 1, 4, 7 }, new[] { 2, 5, 8 },
            new[] { 0, 4, 8 }, new[] { 2, 4, 6 }
        }; // mirrors gameplatform-web/src/lib/utils/tictactoe.ts's WINNING_LINES

        private sealed class MorpionMoveData
        {
            public int BoardIndex { get; set; }
            public string Symbol { get; set; } = string.Empty;
        }

        private readonly ApplicationDbContext _context;
        private readonly IConnect4Service _connect4Service;
        private readonly IGameService _gameService;

        public GameHub(
            ApplicationDbContext context,
            IConnect4Service connect4Service,
            IGameService gameService)
        {
            _context = context;
            _connect4Service = connect4Service;
            _gameService = gameService;
        }

        public async Task JoinGame(int sessionId, string playerPseudo)
        {
            string groupName = $"game-{sessionId}";
            await Groups.AddToGroupAsync(Context.ConnectionId, groupName);

            Console.WriteLine($"Player {playerPseudo} joined group {groupName}");

            await Clients.OthersInGroup(groupName)
                .SendAsync("PlayerJoined", new { playerPseudo });
        }

        /// <summary>
        /// Morpion move — server-validated. The client used to be fully trusted (turn order,
        /// occupancy, symbol assignment were all client-only checks, easily bypassed by any
        /// direct hub call). Persists via the already-existing (previously unused) GameAction
        /// table so state survives across calls without a new entity/migration.
        /// </summary>
        public async Task SendGameAction(int sessionId, int boardIndex, string symbol, string playerPseudo)
        {
            string groupName = $"game-{sessionId}";

            if (boardIndex < 0 || boardIndex > 8 || (symbol != "X" && symbol != "O"))
            {
                await Clients.Caller.SendAsync("Error", new { message = "Invalid move parameters" });
                return;
            }

            var session = await GetSessionWithPlayersAsync(sessionId);
            if (session == null || session.Lobby == null)
            {
                await Clients.Caller.SendAsync("Error", new { message = "Session not found" });
                return;
            }

            if (session.Status != GameStatus.InProgress)
            {
                await Clients.Caller.SendAsync("Error", new { message = "Game is not in progress" });
                return;
            }

            var players = session.Lobby.Players;
            var playerIndex = players.FindIndex(p => p.Pseudo == playerPseudo);
            if (playerIndex == -1)
            {
                await Clients.Caller.SendAsync("Error", new { message = "Player not found in this lobby" });
                return;
            }

            var expectedSymbol = playerIndex == 0 ? "X" : "O";
            if (symbol != expectedSymbol)
            {
                await Clients.Caller.SendAsync("Error", new { message = $"You are '{expectedSymbol}', not '{symbol}'" });
                return;
            }

            var player = players[playerIndex];
            var actions = await _gameService.GetGameActionsAsync(sessionId);
            var board = ReplayMorpionBoard(actions);

            if (CheckMorpionWinner(board) != null || board.All(c => c != null))
            {
                await Clients.Caller.SendAsync("Error", new { message = "Game is already over" });
                return;
            }

            if (board[boardIndex] != null)
            {
                await Clients.Caller.SendAsync("Error", new { message = "Cell already occupied" });
                return;
            }

            var xCount = board.Count(c => c == "X");
            var oCount = board.Count(c => c == "O");
            var nextTurnSymbol = xCount > oCount ? "O" : "X";
            if (symbol != nextTurnSymbol)
            {
                Console.WriteLine($"[Morpion] Rejected out-of-turn move from {playerPseudo} (sent {symbol}, expected {nextTurnSymbol})");
                await Clients.Caller.SendAsync("Error", new { message = "Not your turn" });
                return;
            }

            var actionData = JsonSerializer.Serialize(new MorpionMoveData { BoardIndex = boardIndex, Symbol = symbol });
            await _gameService.RecordActionAsync(sessionId, player.Id, MorpionActionType, actionData);

            Console.WriteLine($"SendGameAction from {playerPseudo}: index={boardIndex}, symbol={symbol}");

            await Clients.Group(groupName)
                .SendAsync("GameActionReceived", new
                {
                    boardIndex,
                    symbol,
                    playerPseudo,
                    timestamp = DateTime.UtcNow
                });
        }

        /// <summary>
        /// Recomputes the Morpion result from persisted GameActions instead of trusting the
        /// caller's winner/hasWinner — a client could previously declare an arbitrary winner.
        /// Signature unchanged: the front end still calls invoke('EndGame', sessionId, pseudo, true).
        /// </summary>
        public async Task EndGame(int sessionId, string winner, bool hasWinner)
        {
            string groupName = $"game-{sessionId}";

            var session = await GetSessionWithPlayersAsync(sessionId);
            if (session == null || session.Lobby == null)
            {
                await Clients.Caller.SendAsync("Error", new { message = "Session not found" });
                return;
            }

            var actions = await _gameService.GetGameActionsAsync(sessionId);
            var board = ReplayMorpionBoard(actions);
            var winningSymbol = CheckMorpionWinner(board);
            var isFull = board.All(c => c != null);

            if (winningSymbol == null && !isFull)
            {
                Console.WriteLine($"[Morpion] Rejected premature EndGame for session {sessionId} (game not actually finished)");
                await Clients.Caller.SendAsync("Error", new { message = "Game is not finished yet" });
                return;
            }

            int? winnerId = null;
            string resolvedWinner = "Égalité";
            bool resolvedHasWinner = false;

            if (winningSymbol != null)
            {
                var winnerIndex = winningSymbol == "X" ? 0 : 1;
                var winnerPlayer = session.Lobby.Players.ElementAtOrDefault(winnerIndex);
                if (winnerPlayer != null)
                {
                    winnerId = winnerPlayer.Id;
                    resolvedWinner = winnerPlayer.Pseudo;
                    resolvedHasWinner = true;
                }
            }

            await _gameService.EndGameAsync(sessionId, winnerId);

            Console.WriteLine($"EndGame for {groupName}: winner={resolvedWinner}, hasWinner={resolvedHasWinner} (client claimed winner={winner}, hasWinner={hasWinner})");

            await Clients.Group(groupName)
                .SendAsync("GameEnded", new
                {
                    winner = resolvedWinner,
                    hasWinner = resolvedHasWinner,
                    timestamp = DateTime.UtcNow
                });
        }

        public async Task LeaveGame(int sessionId, string playerPseudo)
        {
            string groupName = $"game-{sessionId}";

            await Groups.RemoveFromGroupAsync(Context.ConnectionId, groupName);

            await Clients.Group(groupName)
                .SendAsync("PlayerLeft", new { playerPseudo });
        }

        public async Task PlayConnect4Move(int sessionId, int column, string playerPseudo)
        {
            try
            {
                var session = await GetSessionWithPlayersAsync(sessionId);

                if (session == null || session.Lobby == null || session.Lobby.Players == null)
                {
                    await Clients.Caller.SendAsync("Error", new { message = "Session or players not found" });
                    return;
                }

                var player = session.Lobby.Players.FirstOrDefault(p => p.Pseudo == playerPseudo);
                if (player == null)
                {
                    await Clients.Caller.SendAsync("Error", new { message = "Player not found" });
                    return;
                }

                var moveResult = await _connect4Service.PlayMoveAsync(
                    sessionId,
                    player.Id,
                    column
                );

                var board = await _connect4Service.GetBoardAsync(sessionId);

                if (board == null)
                {
                    await Clients.Caller.SendAsync("Error", new { message = "Board not found" });
                    return;
                }

                // Gérer la fin de partie
                if (moveResult.result == Connect4Result.PlayerWon)
                {
                    await _gameService.EndGameAsync(sessionId, player.Id);

                    await Clients.Group($"game-{sessionId}").SendAsync(
                        "Connect4BoardUpdated",
                        new
                        {
                            board = board.Board,
                            currentPlayer = board.CurrentPlayerIndex,
                            column,
                            result = moveResult.result.ToString(),
                            winnerId = player.Id,
                            gameEnded = true
                        }
                    );
                }
                else if (moveResult.result == Connect4Result.GameDraw)
                {
                    await _gameService.EndGameAsync(sessionId, null);

                    await Clients.Group($"game-{sessionId}").SendAsync(
                        "Connect4BoardUpdated",
                        new
                        {
                            board = board.Board,
                            currentPlayer = board.CurrentPlayerIndex,
                            column,
                            result = moveResult.result.ToString(),
                            winnerId = (int?)null,
                            gameEnded = true
                        }
                    );
                }
                else if (moveResult.result == Connect4Result.MoveMade)
                {
                    await Clients.Group($"game-{sessionId}").SendAsync(
                        "Connect4BoardUpdated",
                        new
                        {
                            board = board.Board,
                            currentPlayer = board.CurrentPlayerIndex,
                            column,
                            result = moveResult.result.ToString(),
                            winnerId = (int?)null,
                            gameEnded = false
                        }
                    );
                }
                else
                {
                    await Clients.Caller.SendAsync("Error", new { message = "Invalid move" });
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in PlayConnect4Move: {ex.Message}");
                await Clients.Caller.SendAsync("Error", new { message = ex.Message });
            }
        }

        private async Task<GameSession?> GetSessionWithPlayersAsync(int sessionId)
        {
            return await _context.GameSessions
                .Include(s => s.Lobby)
                .ThenInclude(l => l!.Players)
                .FirstOrDefaultAsync(s => s.Id == sessionId);
        }

        private static string?[] ReplayMorpionBoard(IEnumerable<GameAction> actions)
        {
            var board = new string?[9];
            foreach (var action in actions.Where(a => a.ActionType == MorpionActionType))
            {
                var move = JsonSerializer.Deserialize<MorpionMoveData>(action.ActionData);
                if (move != null && move.BoardIndex is >= 0 and <= 8)
                    board[move.BoardIndex] = move.Symbol;
            }
            return board;
        }

        private static string? CheckMorpionWinner(string?[] board)
        {
            foreach (var line in WinningLines)
            {
                var (a, b, c) = (line[0], line[1], line[2]);
                if (board[a] != null && board[a] == board[b] && board[a] == board[c])
                    return board[a];
            }
            return null;
        }
    }
}
