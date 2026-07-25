using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GamePlatform.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class RenameLobbyPrivatePasswordToHash : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "PrivatePassword",
                table: "Lobbies",
                newName: "PrivatePasswordHash");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "PrivatePasswordHash",
                table: "Lobbies",
                newName: "PrivatePassword");
        }
    }
}
