using System.ComponentModel.DataAnnotations;

namespace Fresh.Application.DTOs;

public sealed class ProductWriteDto
{
    [Required, MaxLength(300)] public required string ProductName { get; init; }
    [Required, MaxLength(450)] public required string ProductCode { get; init; }
    public string? Description { get; init; }
    public required decimal Price { get; init; }
    public required int CategoryId { get; init; }
    public required int BrandId { get; init; }
    public required int ColorId { get; init; }
    [Required, MinLength(1)] public required List<StockDto> Sizes { get; init; }
}

public sealed class StockDto
{
    public required int SizeId { get; init; }
    public required int StockQuantity { get; init; }
}
public sealed record ColorOptionDto(int ColorId, string ColorName);
public sealed record SizeOptionDto(int SizeId, string SizeName);
