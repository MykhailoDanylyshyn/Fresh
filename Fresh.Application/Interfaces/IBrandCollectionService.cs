using Fresh.Application.DTOs;

namespace Fresh.Application.Interfaces
{
    public interface IBrandCollectionService : IService<BrandCollectionDTO>
    {
        Task AddBrand(int collectionId, int brandId);

        Task RemoveBrand(int collectionId, int brandId);
    }
}