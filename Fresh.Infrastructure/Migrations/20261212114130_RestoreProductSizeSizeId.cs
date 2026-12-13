using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Fresh.Infrastructure.EF.Migrations
{
    /// <inheritdoc />
    public partial class RestoreProductSizeSizeId : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ProductSizes_SizeOptions_SizeOptionId",
                table: "ProductSizes");

            migrationBuilder.RenameColumn(
                name: "SizeOptionId",
                table: "ProductSizes",
                newName: "SizeId");

            migrationBuilder.RenameIndex(
                name: "IX_ProductSizes_SizeOptionId",
                table: "ProductSizes",
                newName: "IX_ProductSizes_SizeId");

            migrationBuilder.RenameIndex(
                name: "IX_ProductSizes_ProductId_SizeOptionId",
                table: "ProductSizes",
                newName: "IX_ProductSizes_ProductId_SizeId");

            migrationBuilder.AddForeignKey(
                name: "FK_ProductSizes_SizeOptions_SizeId",
                table: "ProductSizes",
                column: "SizeId",
                principalTable: "SizeOptions",
                principalColumn: "SizeOptionId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ProductSizes_SizeOptions_SizeId",
                table: "ProductSizes");

            migrationBuilder.RenameColumn(
                name: "SizeId",
                table: "ProductSizes",
                newName: "SizeOptionId");

            migrationBuilder.RenameIndex(
                name: "IX_ProductSizes_SizeId",
                table: "ProductSizes",
                newName: "IX_ProductSizes_SizeOptionId");

            migrationBuilder.RenameIndex(
                name: "IX_ProductSizes_ProductId_SizeId",
                table: "ProductSizes",
                newName: "IX_ProductSizes_ProductId_SizeOptionId");

            migrationBuilder.AddForeignKey(
                name: "FK_ProductSizes_SizeOptions_SizeOptionId",
                table: "ProductSizes",
                column: "SizeOptionId",
                principalTable: "SizeOptions",
                principalColumn: "SizeOptionId");
        }
    }
}
