using Fresh.Application.DTOs;

namespace Fresh.Application.Interfaces;

public interface IProductReadRepository
{
    Task<ProductDetailsDto?> GetDetailsByIdAsync(int productId, CancellationToken cancellationToken = default);
}