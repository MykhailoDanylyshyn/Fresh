using Fresh.Application.Interfaces;
using Fresh.Domain.Entities;
using Fresh.Infrastructure.EF;
using Microsoft.EntityFrameworkCore;

namespace Fresh.Infrastructure.Repositories
{
    public class BrandCollectionRepository(FreshContext db)
        : Repository<BrandCollection>(db), IBrandCollectionRepository
    {
        public async Task<BrandCollection?> GetWithBrands(int id)
        {
            return await db.BrandCollections
                .Include(bc => bc.Brands)
                    .ThenInclude(bcb => bcb.Brand)
                .FirstOrDefaultAsync(bc => bc.BrandCollectionId == id);
        }

        public async Task<IEnumerable<BrandCollection>> GetAllWithBrands()
        {
            return await db.BrandCollections
                .Include(bc => bc.Brands)
                    .ThenInclude(bcb => bcb.Brand)
                .ToListAsync();
        }

        // Видалення бренду з колекції
        public async Task RemoveBrand(int collectionId, int brandId)
        {
            var relation = await db.BrandCollectionBrands.FindAsync(
                brandId, collectionId);

            if (relation != null)
                db.BrandCollectionBrands.Remove(relation);
        }
    }
}