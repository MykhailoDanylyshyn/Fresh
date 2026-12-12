
namespace Fresh.Application.DTOs;

public class ProductDTO
{
    public int ProductId { get; set; }

    public string ProductName { get; set; } = string.Empty;

    public string ProductCode { get; set; } = string.Empty;

    public string? Description { get; set; }

    // Базова ціна товару
    public decimal Price { get; set; }

    // Ідентифікатори для фільтрації
    public int BrandId { get; set; }

    public int CategoryId { get; set; }

    public int ColorId { get; set; }

    // Назви для відображення
    public string? BrandName { get; set; }

    public string? CategoryName { get; set; }

    public string? ColorName { get; set; }

    // Головне фото
    public string? MainImageUrl { get; set; }

    public DateTime CreatedAt { get; set; }
}