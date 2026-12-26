using System.Globalization;
using System.Text.RegularExpressions;
using Fresh.Domain.Entities;
using Fresh.Infrastructure.EF;
using Microsoft.EntityFrameworkCore;

namespace Fresh.Infrastructure.Seeding;

public sealed record ImportReport(
    int ParsedProducts,
    int AddedProducts,
    int SkippedProducts,
    int AddedSizes,
    int AddedImages,
    bool DryRun);

/// <summary>
/// Імпортує 160 товарів із SQL-скрипта NEXT у локальну базу SQLite через FreshContext.
/// </summary>
public sealed class NextCatalogSqlImporter
{
    private readonly FreshContext _context;

    public NextCatalogSqlImporter(FreshContext context)
    {
        _context = context;
    }

    public async Task<ImportReport> ImportFromSqlAsync(
        string sqlContent,
        bool dryRun = false,
        int demoStock = 10,
        CancellationToken ct = default)
    {
        var products = ParseProducts(sqlContent);
        var sizesByCode = ParseSizes(sqlContent);
        var imagesByCode = ParseImages(sqlContent);

        if (products.Count != 160)
            throw new InvalidOperationException($"Очікувалось 160 товарів, розпарсено: {products.Count}.");

        await using var tx = await _context.Database.BeginTransactionAsync(ct);

        var existingCodes = (await _context.Products
            .AsNoTracking()
            .Where(p => p.ProductCode != null)
            .Select(p => p.ProductCode!)
            .ToListAsync(ct))
            .Select(NormalizeKey)
            .ToHashSet();

        var categories = (await _context.Categories.ToListAsync(ct))
            .GroupBy(c => NormalizeKey(c.CategoryName))
            .ToDictionary(g => g.Key, g => g.First());

        var brands = (await _context.Brands.ToListAsync(ct))
            .GroupBy(b => NormalizeKey(b.BrandName))
            .ToDictionary(g => g.Key, g => g.First());

        var colors = (await _context.Colors.ToListAsync(ct))
            .GroupBy(c => NormalizeKey(c.ColorName))
            .ToDictionary(g => g.Key, g => g.First());

        var sizeOptions = (await _context.SizeOptions.ToListAsync(ct))
            .GroupBy(s => (s.CategoryId, Key: NormalizeKey(s.SizeName)))
            .ToDictionary(g => g.Key, g => g.First());

        var importAt = DateTime.UtcNow;
        var addedProducts = 0;
        var skippedProducts = 0;
        var addedSizes = 0;
        var addedImages = 0;

        foreach (var item in products.OrderBy(p => p.Seq))
        {
            var codeKey = NormalizeKey(item.ProductCode);
            if (existingCodes.Contains(codeKey))
            {
                skippedProducts++;
                continue;
            }

            // 1. Категорія
            var catKey = NormalizeKey(item.CategoryName);
            if (!categories.TryGetValue(catKey, out var category))
            {
                category = new Category { CategoryName = item.CategoryName.Trim() };
                _context.Categories.Add(category);
                await _context.SaveChangesAsync(ct);
                categories[catKey] = category;
            }

            // 2. Бренд (з урахуванням перейменувань під довідник)
            var normalizedBrandName = NormalizeBrandName(item.BrandName);
            var brandKey = NormalizeKey(normalizedBrandName);
            if (!brands.TryGetValue(brandKey, out var brand))
            {
                brand = new Brand { BrandName = normalizedBrandName };
                _context.Brands.Add(brand);
                await _context.SaveChangesAsync(ct);
                brands[brandKey] = brand;
            }

            // 3. Колір
            var colorKey = NormalizeKey(item.ColorName);
            if (!colors.TryGetValue(colorKey, out var color))
            {
                color = new ColorProduct { ColorName = item.ColorName.Trim() };
                _context.Colors.Add(color);
                await _context.SaveChangesAsync(ct);
                colors[colorKey] = color;
            }

            // 4. Товар
            var product = new Product
            {
                ProductName = item.ProductName,
                ProductCode = item.ProductCode,
                Description = item.Description,
                BrandId = brand.BrandId,
                ColorId = color.ColorProductId,
                CategoryId = category.CategoryId,
                Price = item.Price,
                CreatedAt = importAt.AddMinutes(-(160 - item.Seq))
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync(ct);
            existingCodes.Add(codeKey);
            addedProducts++;

            // 5. Розміри товару
            if (sizesByCode.TryGetValue(item.ProductCode, out var itemSizes))
            {
                var usedSizeIds = new HashSet<int>();
                foreach (var sz in itemSizes.OrderBy(s => s.SortOrder))
                {
                    var sizeKey = (category.CategoryId, Key: NormalizeKey(sz.SizeName));
                    if (!sizeOptions.TryGetValue(sizeKey, out var sizeOpt))
                    {
                        sizeOpt = new SizeOption
                        {
                            SizeName = sz.SizeName.Trim(),
                            CategoryId = category.CategoryId
                        };
                        _context.SizeOptions.Add(sizeOpt);
                        await _context.SaveChangesAsync(ct);
                        sizeOptions[sizeKey] = sizeOpt;
                    }

                    if (!usedSizeIds.Add(sizeOpt.SizeOptionId))
                        continue;

                    _context.ProductSizes.Add(new ProductSize
                    {
                        ProductId = product.ProductId,
                        SizeId = sizeOpt.SizeOptionId,
                        StockQuantity = demoStock
                    });
                    addedSizes++;
                }
            }

            // 6. Фото товару (перше за SortOrder вставляється першим)
            if (imagesByCode.TryGetValue(item.ProductCode, out var itemImages))
            {
                foreach (var img in itemImages.OrderBy(i => i.SortOrder))
                {
                    _context.ProductImages.Add(new ProductImage
                    {
                        ProductId = product.ProductId,
                        ProductImageURL = img.ImageUrl
                    });
                    addedImages++;
                }
            }

            await _context.SaveChangesAsync(ct);
        }

        if (dryRun)
            await tx.RollbackAsync(ct);
        else
            await tx.CommitAsync(ct);

        return new ImportReport(
            ParsedProducts: products.Count,
            AddedProducts: addedProducts,
            SkippedProducts: skippedProducts,
            AddedSizes: addedSizes,
            AddedImages: addedImages,
            DryRun: dryRun);
    }

    private static string NormalizeKey(string? value)
        => string.IsNullOrWhiteSpace(value)
            ? string.Empty
            : Regex.Replace(value.Trim(), @"\s+", " ").ToLowerInvariant();

    private static string NormalizeBrandName(string brandName)
    {
        var clean = Regex.Replace(brandName.Trim(), @"\s+", " ");
        return clean.ToLowerInvariant() switch
        {
            "little bird" => "Little Bird By Jools Oliver",
            "fat face" => "FatFace",
            _ => clean
        };
    }

    private static string UnquoteSql(string raw) => raw.Replace("''", "'");

    private static List<SrcProduct> ParseProducts(string sql)
    {
        // Підтримує як N'...', так і звичайні '...' та NULL в Description
        var pattern = new Regex(
            @"INSERT\s+INTO\s+#SrcProduct\s+VALUES\s*\(\s*(\d+)\s*,\s*N?'((?:''|[^'])*)'\s*,\s*N?'((?:''|[^'])*)'\s*,\s*(?:NULL|N?'((?:''|[^'])*)')\s*,\s*([0-9]+(?:\.[0-9]+)?)\s*,\s*N?'((?:''|[^'])*)'\s*,\s*N?'((?:''|[^'])*)'\s*,\s*N?'((?:''|[^'])*)'\s*,\s*N?'((?:''|[^'])*)'\s*\)\s*;",
            RegexOptions.Singleline | RegexOptions.IgnoreCase);

        var list = new List<SrcProduct>();
        foreach (Match m in pattern.Matches(sql))
        {
            list.Add(new SrcProduct(
                Seq: int.Parse(m.Groups[1].Value, CultureInfo.InvariantCulture),
                ProductCode: UnquoteSql(m.Groups[2].Value),
                ProductName: UnquoteSql(m.Groups[3].Value),
                Description: m.Groups[4].Success ? UnquoteSql(m.Groups[4].Value) : null,
                Price: decimal.Parse(m.Groups[5].Value, CultureInfo.InvariantCulture),
                BrandName: UnquoteSql(m.Groups[6].Value),
                CategoryName: UnquoteSql(m.Groups[7].Value),
                ColorName: UnquoteSql(m.Groups[8].Value),
                SourceUrl: UnquoteSql(m.Groups[9].Value)));
        }
        return list;
    }

    private static Dictionary<string, List<SrcSize>> ParseSizes(string sql)
    {
        var blockPattern = new Regex(@"INSERT\s+INTO\s+#SrcSize\b[^;]+;", RegexOptions.Singleline | RegexOptions.IgnoreCase);
        var tuplePattern = new Regex(@"\(\s*N?'((?:''|[^'])*)'\s*,\s*N?'((?:''|[^'])*)'\s*,\s*(\d+)\s*\)");

        var dict = new Dictionary<string, List<SrcSize>>(StringComparer.OrdinalIgnoreCase);
        foreach (Match block in blockPattern.Matches(sql))
        {
            foreach (Match m in tuplePattern.Matches(block.Value))
            {
                var code = UnquoteSql(m.Groups[1].Value);
                var sizeName = UnquoteSql(m.Groups[2].Value);
                var sortOrder = int.Parse(m.Groups[3].Value, CultureInfo.InvariantCulture);

                if (!dict.TryGetValue(code, out var list))
                {
                    list = [];
                    dict[code] = list;
                }
                list.Add(new SrcSize(sizeName, sortOrder));
            }
        }
        return dict;
    }

    private static Dictionary<string, List<SrcImage>> ParseImages(string sql)
    {
        var blockPattern = new Regex(@"INSERT\s+INTO\s+#SrcImage\b[^;]+;", RegexOptions.Singleline | RegexOptions.IgnoreCase);
        var tuplePattern = new Regex(@"\(\s*N?'((?:''|[^'])*)'\s*,\s*N?'((?:''|[^'])*)'\s*,\s*(\d+)\s*\)");

        var dict = new Dictionary<string, List<SrcImage>>(StringComparer.OrdinalIgnoreCase);
        foreach (Match block in blockPattern.Matches(sql))
        {
            foreach (Match m in tuplePattern.Matches(block.Value))
            {
                var code = UnquoteSql(m.Groups[1].Value);
                var imageUrl = UnquoteSql(m.Groups[2].Value);
                var sortOrder = int.Parse(m.Groups[3].Value, CultureInfo.InvariantCulture);

                if (!dict.TryGetValue(code, out var list))
                {
                    list = [];
                    dict[code] = list;
                }
                list.Add(new SrcImage(imageUrl, sortOrder));
            }
        }
        return dict;
    }

    private sealed record SrcProduct(
        int Seq,
        string ProductCode,
        string ProductName,
        string? Description,
        decimal Price,
        string BrandName,
        string CategoryName,
        string ColorName,
        string SourceUrl);

    private sealed record SrcSize(string SizeName, int SortOrder);
    private sealed record SrcImage(string ImageUrl, int SortOrder);
}