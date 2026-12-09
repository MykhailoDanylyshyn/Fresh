using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Fresh.Infrastructure.EF.Migrations
{
    /// <inheritdoc />
    public partial class AddBrandVideoUrl : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "VideoUrl",
                table: "Brands",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "VideoUrl",
                table: "Brands");
        }
    }
}
