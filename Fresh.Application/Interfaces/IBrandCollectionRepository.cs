using Fresh.Domain.Entities;

namespace Fresh.Application.Interfaces
{
    public interface IBrandCollectionRepository : IRepository<BrandCollection>
    {
        Task<BrandCollection?> GetWithBrands(int id);

        Task<IEnumerable<BrandCollection>> GetAllWithBrands();
        Task RemoveBrand(int collectionId, int brandId);
    }
}