using Fresh.Application.DTOs;

namespace Fresh.Application.Interfaces;

public interface IProductCatalogService
{
    Task<ProductCatalogResultDTO> GetProducts(
        int? categoryId,
        int? brandId,
        int? sizeId,
        int? colorId,
        decimal? minPrice,
        decimal? maxPrice,
        string? search,
        string? sortBy,
        int page,
        int pageSize);
}