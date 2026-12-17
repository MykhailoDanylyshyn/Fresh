using Fresh.Application.DTOs;

namespace Fresh.Application.Interfaces;

public interface IProductManagementService
{
    Task<List<ColorOptionDto>> Colors();
    Task<List<SizeOptionDto>> Sizes(int categoryId);
    Task<int> Save(int? id, ProductWriteDto input);
    Task Delete(int id);
    Task<List<ProductImageDto>> AddImages(int id, IReadOnlyList<string> urls);
    Task DeleteImage(int id, int imageId);
}

public interface IProductImageStorage
{
    Task<string> Save(int productId, Stream stream, string extension);
    void Remove(string url);
}

public sealed class ProductConflictException(string message) : Exception(message);
