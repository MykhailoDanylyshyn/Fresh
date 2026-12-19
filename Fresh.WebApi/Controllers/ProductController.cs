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
            return BadRequest("Номер сторінки повинен бути більшим за 0.");
        }

        if (pageSize < 1 || pageSize > 100)
        {
            return BadRequest("Розмір сторінки повинен бути від 1 до 100.");
        }

        if (minPrice < 0 || maxPrice < 0)
        {
            return BadRequest("Ціна не може бути від'ємною.");
        }

        if (minPrice.HasValue &&
            maxPrice.HasValue &&
            minPrice.Value > maxPrice.Value)
        {
            return BadRequest("Мінімальна ціна не може перевищувати максимальну.");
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