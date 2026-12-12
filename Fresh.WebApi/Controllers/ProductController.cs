using Fresh.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Fresh.WebApi.Controllers;

[ApiController]
[Route("api/products")]
public class ProductController(
    IProductCatalogService productCatalogService) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetProducts(
        [FromQuery] int? categoryId,
        [FromQuery] int? brandId,
        [FromQuery] int? sizeId,
        [FromQuery] int? colorId,
        [FromQuery] decimal? minPrice,
        [FromQuery] decimal? maxPrice,
        [FromQuery] string? search,
        [FromQuery] string? sortBy = "newest",
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 12)
    {
        // Перевірка пагінації
        if (page < 1)
        {
        }

        if (pageSize < 1 || pageSize > 100)
        {
        }

        // Перевірка ціни
        if (minPrice < 0 || maxPrice < 0)
        {
        }

        if (minPrice.HasValue &&
            maxPrice.HasValue &&
            minPrice.Value > maxPrice.Value)
        {
        }

        // Отримання товарів
        var result = await productCatalogService.GetProducts(
            categoryId,
            brandId,
            sizeId,
            colorId,
            minPrice,
            maxPrice,
            search,
            sortBy,
            page,
            pageSize);

        return Ok(result);
    }
}