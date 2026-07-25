using GamePlatform.Core.Entities;
using GamePlatform.Core.Enums;

namespace GamePlatform.Core.Interfaces
{
    public interface IConnect4Service
    {
        Task<Connect4Board> InitializeBoardAsync(int sessionId);
        Task<(Connect4Result result, int? winnerId)> PlayMoveAsync(int sessionId, int playerId, int column);
        Task<Connect4Board?> GetBoardAsync(int sessionId);
        bool IsValidMove(int[] board, int column);
        int? CheckWinner(int[] board);
    }
}