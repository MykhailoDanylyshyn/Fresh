using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Fresh.Infrastructure.EF;
using Microsoft.EntityFrameworkCore;

namespace Fresh.Infrastructure.Services;

public class ProductCatalogService(FreshContext context)
    : IProductCatalogService
{
    public async Task<ProductCatalogResultDTO> GetProducts(
        int? categoryId,
        int? brandId,
        int? sizeId,
        int? colorId,
        decimal? minPrice,
        decimal? maxPrice,
        string? search,
        string? sortBy,
        int page,
        int pageSize)
    {
        IQueryable<Fresh.Domain.Entities.Product> query =
            context.Products.AsNoTracking();

        if (categoryId.HasValue)
        {
        }

        if (brandId.HasValue)
        {
        }

        {
        }

        {
            query = query.Where(p =>
        }

        if (minPrice.HasValue)
        {
        }

        if (maxPrice.HasValue)
        {
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            string searchTerm = search.Trim();

            query = query.Where(p =>
                p.ProductName.Contains(searchTerm));
        }

        int totalCount = await query.CountAsync();

        {





        };

        var products = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new ProductDTO
            {
                ProductId = p.ProductId,
                ProductName = p.ProductName,
                ProductCode = p.ProductCode,
                Description = p.Description,
                Price = p.Price,

                BrandName = p.Brand != null
                    ? p.Brand.BrandName
                    : null,

                CategoryName = p.Category != null
                    ? p.Category.CategoryName
                    : null,

                ColorName = p.Color != null
                    ? p.Color.ColorName
                    : null,

                MainImageUrl = p.ProductImages
                    .OrderBy(image => image.ProductImageId)
                    .Select(image => image.ProductImageURL)
            })
            .ToListAsync();

        // 12. Повернення результату
        return new ProductCatalogResultDTO
        {
            Products = products,
            Page = page,
            PageSize = pageSize,
            TotalCount = totalCount
        };
    }
}