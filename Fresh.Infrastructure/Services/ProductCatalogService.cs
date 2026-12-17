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
        // Базовий запит до товарів.
        IQueryable<Fresh.Domain.Entities.Product> query =
            context.Products.AsNoTracking();

        // Фільтрація за категорією.
        if (categoryId.HasValue)
        {
            query = query.Where(p => p.CategoryId == categoryId.Value);
        }

        // Фільтрація за брендом.
        if (brandId.HasValue)
        {
            query = query.Where(p => p.BrandId == brandId.Value);
        }

        // Фільтрація за кольором.
        if (colorId.HasValue)
        {
            query = query.Where(p => p.ColorId == colorId.Value);
        }

        // Фільтрація за розміром.
        if (sizeId.HasValue)
        {
            query = query.Where(p =>
                p.ProductSizes.Any(ps => ps.SizeId == sizeId.Value));
        }

        // Мінімальна ціна.
        if (minPrice.HasValue)
        {
            query = query.Where(p => p.Price >= minPrice.Value);
        }

        // Максимальна ціна.
        if (maxPrice.HasValue)
        {
            query = query.Where(p => p.Price <= maxPrice.Value);
        }

        // Пошук за назвою товару.
        if (!string.IsNullOrWhiteSpace(search))
        {
            string searchTerm = search.Trim();

            query = query.Where(p =>
                p.ProductName.Contains(searchTerm) || p.ProductCode.Contains(searchTerm) ||
                (p.Brand != null && p.Brand.BrandName.Contains(searchTerm)));
        }

        // Загальна кількість товарів після фільтрації.
        int totalCount = await query.CountAsync();

        // Сортування.
        query = sortBy?.ToLowerInvariant() switch
        {
            "priceasc" => query.OrderBy(p => p.Price),

            "pricedesc" => query.OrderByDescending(p => p.Price),

            "nameasc" => query.OrderBy(p => p.ProductName),

            "namedesc" => query.OrderByDescending(p => p.ProductName),

            "newest" or null or "" =>
                query.OrderByDescending(p => p.CreatedAt),

            _ => query.OrderByDescending(p => p.CreatedAt)
        };

        // Пагінація та формування DTO.
        var products = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new ProductDTO
            {
                ProductId = p.ProductId,
                BrandId = p.BrandId,
                CategoryId = p.CategoryId,
                ColorId = p.ColorId,
                ProductName = p.ProductName,
                ProductCode = p.ProductCode,
                Description = p.Description,
                Price = p.Price,
                CreatedAt = p.CreatedAt,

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
                    .FirstOrDefault()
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