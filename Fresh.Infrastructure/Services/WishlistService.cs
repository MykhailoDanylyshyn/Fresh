using Fresh.Application.Interfaces;
using Fresh.Domain.Entities;
using Fresh.Infrastructure.EF;
using Microsoft.EntityFrameworkCore;

namespace Fresh.Infrastructure.Services;

public sealed class WishlistService(FreshContext db) : IWishlistService
{
    public Task<List<SavedProduct>> ListAsync(int userId, CancellationToken ct) =>
        db.WishlistItems.AsNoTracking().Where(i => i.UserId == userId)
            .OrderByDescending(i => i.AddedAtUtc).ThenBy(i => i.ProductId)
            .Select(i => new SavedProduct(i.ProductId, i.Product.ProductName,
                i.Product.Brand!.BrandName, i.Product.Price,
                i.Product.ProductImages.OrderBy(p => p.ProductImageId)
                    .Select(p => p.ProductImageURL).FirstOrDefault(),
                i.Product.ProductSizes.Any(s => s.StockQuantity > 0)))
            .ToListAsync(ct);

    public async Task<bool> AddAsync(int userId, int productId, CancellationToken ct)
    {
        if (!await db.Products.AnyAsync(p => p.ProductId == productId, ct))
            return false;

        var item = new WishlistItem { UserId = userId, ProductId = productId };
        db.WishlistItems.Add(item);
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            // A concurrent save of the same pair already satisfies this request.
            db.Entry(item).State = EntityState.Detached;
            if (await db.WishlistItems.AnyAsync(i => i.UserId == userId && i.ProductId == productId, ct))
                return true;
            if (!await db.Products.AnyAsync(p => p.ProductId == productId, ct))
                return false;
            throw;
        }
        return true;
    }

    public async Task RemoveAsync(int userId, int productId, CancellationToken ct) =>
        await db.WishlistItems.Where(i => i.UserId == userId && i.ProductId == productId)
            .ExecuteDeleteAsync(ct);
}
