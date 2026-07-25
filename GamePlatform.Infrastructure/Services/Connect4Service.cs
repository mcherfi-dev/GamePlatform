using GamePlatform.Core.Entities;
using GamePlatform.Core.Interfaces;
using GamePlatform.Core.Enums;
using GamePlatform.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Infrastructure.Services
{
    public class Connect4Service : IConnect4Service
    {
        private readonly ApplicationDbContext _context;
        private const int ROWS = 6;
        private const int COLS = 7;

        public Connect4Service(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Connect4Board> InitializeBoardAsync(int sessionId)
        {
            var board = new Connect4Board
            {
                GameSessionId = sessionId,
                Board = Enumerable.Repeat(-1, 42).ToArray(),
                CurrentPlayerIndex = 0,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Connect4Boards.Add(board);
            await _context.SaveChangesAsync();
            return board;
        }

        public bool IsValidMove(int[] board, int column)
        {
            if (column < 0 || column >= COLS)
                return false;

            // Vérifier si la colonne n'est pas pleine
            return board[column] == -1; // Position en haut de la colonne
        }

        public async Task<(Connect4Result result, int? winnerId)> PlayMoveAsync(
            int sessionId, int playerId, int column)
        {
            var board = await GetBoardAsync(sessionId);
            if (board == null)
                return (Connect4Result.InvalidMove, null);

            if (!IsValidMove(board.Board, column))
                return (Connect4Result.InvalidMove, null);

            // Trouver la ligne disponible dans la colonne
            int row = FindNextAvailableRow(board.Board, column);
            if (row == -1)
                return (Connect4Result.InvalidMove, null);

            // Placer la pièce (joueur 1 ou 2)
            int playerValue = board.CurrentPlayerIndex == 0 ? 1 : 2;
            int index = row * COLS + column;
            board.Board[index] = playerValue;

            // Vérifier le gagnant
            int? winner = CheckWinner(board.Board);
            if (winner.HasValue)
            {
                board.UpdatedAt = DateTime.UtcNow;
                _context.Connect4Boards.Update(board);
                await _context.SaveChangesAsync();
                return (Connect4Result.PlayerWon, playerId);
            }

            // Vérifier l'égalité
            if (IsBoardFull(board.Board))
            {
                board.UpdatedAt = DateTime.UtcNow;
                _context.Connect4Boards.Update(board);
                await _context.SaveChangesAsync();
                return (Connect4Result.GameDraw, null);
            }

            // Changer de joueur
            board.CurrentPlayerIndex = board.CurrentPlayerIndex == 0 ? 1 : 0;
            board.UpdatedAt = DateTime.UtcNow;
            _context.Connect4Boards.Update(board);
            await _context.SaveChangesAsync();

            return (Connect4Result.MoveMade, null);
        }

        public async Task<Connect4Board?> GetBoardAsync(int sessionId)
        {
            return await _context.Connect4Boards
                .FirstOrDefaultAsync(b => b.GameSessionId == sessionId);
        }

        public int? CheckWinner(int[] board)
        {
            // Vérifier horizontalement
            for (int row = 0; row < ROWS; row++)
            {
                for (int col = 0; col <= COLS - 4; col++)
                {
                    int idx = row * COLS + col;
                    if (board[idx] != -1 &&
                        board[idx] == board[idx + 1] &&
                        board[idx] == board[idx + 2] &&
                        board[idx] == board[idx + 3])
                        return board[idx];
                }
            }

            // Vérifier verticalement
            for (int col = 0; col < COLS; col++)
            {
                for (int row = 0; row <= ROWS - 4; row++)
                {
                    int idx = row * COLS + col;
                    if (board[idx] != -1 &&
                        board[idx] == board[idx + COLS] &&
                        board[idx] == board[idx + 2 * COLS] &&
                        board[idx] == board[idx + 3 * COLS])
                        return board[idx];
                }
            }

            // Vérifier diagonalement (\)
            for (int row = 0; row <= ROWS - 4; row++)
            {
                for (int col = 0; col <= COLS - 4; col++)
                {
                    int idx = row * COLS + col;
                    if (board[idx] != -1 &&
                        board[idx] == board[idx + COLS + 1] &&
                        board[idx] == board[idx + 2 * (COLS + 1)] &&
                        board[idx] == board[idx + 3 * (COLS + 1)])
                        return board[idx];
                }
            }

            // Vérifier diagonalement (/)
            for (int row = 3; row < ROWS; row++)
            {
                for (int col = 0; col <= COLS - 4; col++)
                {
                    int idx = row * COLS + col;
                    if (board[idx] != -1 &&
                        board[idx] == board[idx - COLS + 1] &&
                        board[idx] == board[idx - 2 * (COLS - 1)] &&
                        board[idx] == board[idx - 3 * (COLS - 1)])
                        return board[idx];
                }
            }

            return null;
        }

        private int FindNextAvailableRow(int[] board, int column)
        {
            for (int row = ROWS - 1; row >= 0; row--)
            {
                if (board[row * COLS + column] == -1)
                    return row;
            }
            return -1;
        }

        private bool IsBoardFull(int[] board)
        {
            return board.All(cell => cell != -1);
        }
    }
}