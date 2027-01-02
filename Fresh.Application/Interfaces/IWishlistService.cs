namespace Fresh.Application.Interfaces;

public record SavedProduct(int ProductId, string ProductName, string BrandName,
    decimal Price, string? MainImageUrl, bool InStock);

public interface IWishlistService
{
    Task<List<SavedProduct>> ListAsync(int userId, CancellationToken ct);
    Task<bool> AddAsync(int userId, int productId, CancellationToken ct);
    Task RemoveAsync(int userId, int productId, CancellationToken ct);
}
