using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace VibeWorkspace.API.Migrations
{
    /// <inheritdoc />
    public partial class AddStudyCostNoteToSession : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "StudyCostNote",
                table: "Sessions",
                type: "longtext",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "StudyCostNote",
                table: "Sessions");
        }
    }
}
