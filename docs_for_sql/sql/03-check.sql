USE [FreshDB];
SELECT (SELECT COUNT(*) FROM dbo.Products) AS Products,
       (SELECT COUNT(*) FROM dbo.ProductImages) AS Images,
       (SELECT COUNT(*) FROM dbo.ProductSizes) AS Sizes,
       (SELECT COUNT(*) FROM dbo.Brands) AS Brands,
       (SELECT COUNT(*) FROM dbo.BrandCollections) AS Collections,
       (SELECT COUNT(*) FROM dbo.BrandCollectionBrands) AS Links;
SELECT * FROM dbo.__EFMigrationsHistory ORDER BY MigrationId;
