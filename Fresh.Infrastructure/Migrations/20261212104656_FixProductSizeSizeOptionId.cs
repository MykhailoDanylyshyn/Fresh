using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Fresh.Infrastructure.EF.Migrations
{
    /// <inheritdoc />
    public partial class FixProductSizeSizeOptionId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                IF EXISTS (SELECT 1 FROM ProductSizes WHERE SizeOptionId IS NOT NULL AND SizeOptionId <> SizeId)
                    THROW 51000, 'Conflicting size IDs. Resolve before migration.', 1;
                UPDATE ProductSizes SET SizeOptionId = SizeId WHERE SizeOptionId IS NULL;
                """);

            migrationBuilder.DropIndex(
                name: "IX_ProductSizes_ProductId_SizeId",
                table: "ProductSizes");

            migrationBuilder.DropColumn(
                name: "SizeId",
                table: "ProductSizes");

            migrationBuilder.AlterColumn<int>(
                name: "SizeOptionId",
                table: "ProductSizes",
                type: "int",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_ProductSizes_ProductId_SizeOptionId",
                table: "ProductSizes",
                columns: new[] { "ProductId", "SizeOptionId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_ProductSizes_ProductId_SizeOptionId",
                table: "ProductSizes");

            migrationBuilder.AlterColumn<int>(
                name: "SizeOptionId",
                table: "ProductSizes",
                type: "int",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AddColumn<int>(
                name: "SizeId",
                table: "ProductSizes",
                type: "int",
                nullable: false,
                defaultValue: 0);
            migrationBuilder.Sql("UPDATE ProductSizes SET SizeId = SizeOptionId;");

            migrationBuilder.CreateIndex(
                name: "IX_ProductSizes_ProductId_SizeId",
                table: "ProductSizes",
                columns: new[] { "ProductId", "SizeId" },
                unique: true);
        }
    }
}
