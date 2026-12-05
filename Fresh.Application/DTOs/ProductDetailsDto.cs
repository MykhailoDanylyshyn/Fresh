namespace Fresh.Application.Products.GetProductById;

public sealed record ProductDetailsDto(
    int ProductId,
    string ProductName,
    string ProductCode,
    string? Description,
    decimal Price,
    int BrandId,
    string? BrandName,
    int CategoryId,
    string? CategoryName,
    int ColorId,
    string? ColorName,
    bool IsInStock,
    IReadOnlyList<ProductImageDto> Images,
    IReadOnlyList<ProductSizeDto> Sizes);

public sealed record ProductImageDto(
    int ProductImageId,
    string ProductImageURL);

public sealed record ProductSizeDto(
    int ProductSizeId,
    int SizeId,
    string? SizeName,
    int StockQuantity)
{
    public bool IsAvailable => StockQuantity > 0;
}