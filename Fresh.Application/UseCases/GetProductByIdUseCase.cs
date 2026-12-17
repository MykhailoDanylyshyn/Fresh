using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;

namespace Fresh.Application.UseCases;

public sealed class GetProductByIdUseCase(IProductReadRepository productReadRepository)
{
    public Task<ProductDetailsDto?> ExecuteAsync(int productId, CancellationToken cancellationToken = default)
    {
        return productReadRepository.GetDetailsByIdAsync(productId, cancellationToken);
    }
}