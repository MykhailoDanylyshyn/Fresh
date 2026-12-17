using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Fresh.Infrastructure.EF.Migrations
{
    /// <inheritdoc />
    public partial class AddBrandCollectionVisibility : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "ShowInNavigation",
                table: "BrandCollections",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "ShowOnBrandsPage",
                table: "BrandCollections",
                type: "bit",
                nullable: false,
                defaultValue: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ShowInNavigation",
                table: "BrandCollections");

            migrationBuilder.DropColumn(
                name: "ShowOnBrandsPage",
                table: "BrandCollections");
        }
    }
}
