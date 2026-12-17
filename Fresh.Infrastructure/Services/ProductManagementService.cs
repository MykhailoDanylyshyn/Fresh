using System.Data;
using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Fresh.Domain.Entities;
using Fresh.Infrastructure.EF;
using Microsoft.EntityFrameworkCore;

namespace Fresh.Infrastructure.Services;

public sealed class ProductManagementService(FreshContext db, IProductImageStorage storage)
    : IProductManagementService
{
    public Task<List<ColorOptionDto>> Colors() => db.Colors.OrderBy(c => c.ColorName)
        .Select(c => new ColorOptionDto(c.ColorProductId, c.ColorName)).ToListAsync();

    public Task<List<SizeOptionDto>> Sizes(int categoryId) => db.SizeOptions
        .Where(s => s.CategoryId == categoryId).OrderBy(s => s.SizeOptionId)
        .Select(s => new SizeOptionDto(s.SizeOptionId, s.SizeName)).ToListAsync();

    private static KeyNotFoundException Missing() => new("Товар не знайдено.");

    private async Task EnsureUnused(int[] ids)
    {
        if (ids.Length == 0) return;
        if (await db.CartItems.AnyAsync(i => ids.Contains(i.ProductSizeId)) ||
            await db.OrderItems.AnyAsync(i => ids.Contains(i.ProductSizeId)))
            throw new ProductConflictException("Товар або розмір уже є в кошику чи замовленні. Можна встановити нульовий залишок.");
    }

    public async Task<int> Save(int? id, ProductWriteDto input)
    {
        if (input.Price < 0 || input.Price >= 10000000000000000m || decimal.Round(input.Price, 2) != input.Price)
            throw new ArgumentException("Вкажіть невід’ємну ціну з точністю до копійок.");
        if (input.Sizes.Count == 0 || input.Sizes.Any(s => s is null || s.StockQuantity < 0))
            throw new ArgumentException("Додайте розміри з невід’ємними залишками.");
        var ids = input.Sizes.Select(s => s.SizeId).Distinct().ToArray();
        if (ids.Length != input.Sizes.Count)
            throw new ArgumentException("Розміри не повинні повторюватися.");

        using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var code = input.ProductCode.Trim();
        var product = id.HasValue
            ? await db.Products.Include(p => p.ProductSizes).SingleOrDefaultAsync(p => p.ProductId == id) ?? throw Missing()
            : new Product { ProductName = input.ProductName.Trim(), ProductCode = code, CreatedAt = DateTime.UtcNow };
        if (await db.Products.AnyAsync(p => p.ProductCode == code && p.ProductId != product.ProductId))
            throw new ProductConflictException("Цей артикул уже існує.");
        if (!await db.Brands.AnyAsync(b => b.BrandId == input.BrandId) ||
            !await db.Colors.AnyAsync(c => c.ColorProductId == input.ColorId) ||
            !await db.Categories.AnyAsync(c => c.CategoryId == input.CategoryId))
            throw new ArgumentException("Перевірте бренд, колір і категорію.");
        if (await db.SizeOptions.CountAsync(s => s.CategoryId == input.CategoryId && ids.Contains(s.SizeOptionId)) != ids.Length)
            throw new ArgumentException("Розміри мають належати вибраній категорії.");

        // Зберігаємо ProductSizeId для всіх розмірів, що залишилися.
        var removed = product.ProductSizes.Where(s => !ids.Contains(s.SizeId)).ToList();
        await EnsureUnused(removed.Select(s => s.ProductSizeId).ToArray());
        db.ProductSizes.RemoveRange(removed);
        foreach (var row in input.Sizes)
        {
            var size = product.ProductSizes.SingleOrDefault(s => s.SizeId == row.SizeId);
            if (size == null)
            {
                size = new ProductSize { SizeId = row.SizeId };
                product.ProductSizes.Add(size);
            }
            size.StockQuantity = row.StockQuantity;
        }
        product.ProductName = input.ProductName.Trim();
        product.ProductCode = code;
        product.Description = input.Description?.Trim();
        product.Price = input.Price;
        product.BrandId = input.BrandId;
        product.ColorId = input.ColorId;
        product.CategoryId = input.CategoryId;
        if (!id.HasValue) db.Products.Add(product);
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return product.ProductId;
    }

    public async Task Delete(int id)
    {
        using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var product = await db.Products.FindAsync(id) ?? throw Missing();
        await EnsureUnused(await db.ProductSizes.Where(s => s.ProductId == id).Select(s => s.ProductSizeId).ToArrayAsync());
        if (await db.CollectionProducts.AnyAsync(c => c.ProductId == id))
            throw new ProductConflictException("Спочатку вилучіть товар із сезонної колекції.");
        var urls = await db.ProductImages.Where(i => i.ProductId == id).Select(i => i.ProductImageURL).ToListAsync();
        db.Products.Remove(product);
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        foreach (var url in urls) storage.Remove(url);
    }

    public async Task<List<ProductImageDto>> AddImages(int id, IReadOnlyList<string> urls)
    {
        var images = urls.Select(url => new ProductImage { ProductId = id, ProductImageURL = url }).ToList();
        db.ProductImages.AddRange(images);
        await db.SaveChangesAsync();
        return images.Select(i => new ProductImageDto(i.ProductImageId, i.ProductImageURL)).ToList();
    }

    public async Task DeleteImage(int id, int imageId)
    {
        var image = await db.ProductImages.SingleOrDefaultAsync(i => i.ProductId == id && i.ProductImageId == imageId)
            ?? throw new KeyNotFoundException("Фото не знайдено.");
        db.ProductImages.Remove(image);
        await db.SaveChangesAsync();
        storage.Remove(image.ProductImageURL);
    }
}
