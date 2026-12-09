using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Fresh.Infrastructure.EF;
using Microsoft.EntityFrameworkCore;

namespace Fresh.Infrastructure.Repositories;

public sealed class ProductReadRepository(FreshContext context) : IProductReadRepository
{
    public async Task<ProductDetailsDto?> GetDetailsByIdAsync(
        int productId,
        CancellationToken cancellationToken = default)
    {
        return await context.Products
            .AsNoTracking()
            .Where(p => p.ProductId == productId)
            .Select(p => new ProductDetailsDto(
                p.ProductId,
                p.ProductName,
                p.ProductCode,
                p.Description,
                p.Price,
                p.BrandId,
                p.Brand != null ? p.Brand.BrandName : string.Empty,
                p.CategoryId,
                p.Category != null ? p.Category.CategoryName : null,
                p.ColorId,
                p.Color != null ? p.Color.ColorName : string.Empty,
                p.ProductSizes.Any(ps => ps.StockQuantity > 0),
                p.ProductImages
                    .OrderBy(i => i.ProductImageId)
                    .Select(i => new ProductImageDto(
                        i.ProductImageId,
                        i.ProductImageURL))
                    .ToList(),
                p.ProductSizes
                    .OrderBy(ps => ps.SizeId)
                    .Select(ps => new ProductSizeDto(
                        ps.ProductSizeId,
                        ps.SizeId,
                        ps.SizeOption != null ? ps.SizeOption.SizeName : string.Empty,
                        ps.StockQuantity))
                    .ToList()))
            .FirstOrDefaultAsync(cancellationToken);
    }
}