USE [FreshDB];
SET NOCOUNT ON;
IF @@TRANCOUNT <> 0 BEGIN RAISERROR(N'Відкрийте новий запит.',16,1); RETURN; END;
SET XACT_ABORT ON;
DECLARE @Apply bit = 0; -- 0 = перевірка без запису, 1 = імпорт
DECLARE @B TABLE (BrandId int PRIMARY KEY, BrandName nvarchar(300), ImageUrl nvarchar(max), VideoUrl nvarchar(max));
DECLARE @C TABLE (BrandCollectionId int PRIMARY KEY, CollectionName nvarchar(300), ShowInNavigation bit, ShowOnBrandsPage bit);
DECLARE @L TABLE (BrandId int, BrandCollectionId int, PRIMARY KEY(BrandId,BrandCollectionId));
INSERT @C ([BrandCollectionId], [CollectionName], [ShowInNavigation], [ShowOnBrandsPage]) VALUES (1, N'Спортивні бренди', 1, 0);
INSERT @C ([BrandCollectionId], [CollectionName], [ShowInNavigation], [ShowOnBrandsPage]) VALUES (2, N'Найкращі модні бренди', 1, 0);
INSERT @C ([BrandCollectionId], [CollectionName], [ShowInNavigation], [ShowOnBrandsPage]) VALUES (3, N'Дитячі бренди', 1, 0);
INSERT @C ([BrandCollectionId], [CollectionName], [ShowInNavigation], [ShowOnBrandsPage]) VALUES (4, N'Бренди товарів для дому', 1, 0);
INSERT @C ([BrandCollectionId], [CollectionName], [ShowInNavigation], [ShowOnBrandsPage]) VALUES (5, N'У ТРЕНДІ', 0, 1);
INSERT @C ([BrandCollectionId], [CollectionName], [ShowInNavigation], [ShowOnBrandsPage]) VALUES (6, N'ТОП ДИТЯЧИХ БРЕНДІВ', 0, 1);
INSERT @C ([BrandCollectionId], [CollectionName], [ShowInNavigation], [ShowOnBrandsPage]) VALUES (7, N'ДИВИТИСЯ ЗА БРЕНДОМ', 0, 1);
INSERT @C ([BrandCollectionId], [CollectionName], [ShowInNavigation], [ShowOnBrandsPage]) VALUES (8, N'КРАЩИЙ ВИБІР', 0, 1);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (1, N'Next Active', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (2, N'adidas', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (3, N'Converse', N'/uploads/brands/images/CONVERSE.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (4, N'New Balance', N'/uploads/brands/images/NEW BALANCE.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (5, N'Nike', N'/uploads/brands/images/NIKE.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (6, N'FatFace', N'/uploads/brands/images/FATFACE.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (7, N'Friends Like These', N'/uploads/brands/images/FRIENDS LIKE THIS.jpg', N'/uploads/brands/videos/Lipsy_August_Penelope_7X3.mp4');
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (8, N'Joules', N'/uploads/brands/images/Joules.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (9, N'Linzi', N'/uploads/brands/images/LINZI.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (10, N'Lipsy', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (11, N'Love & Roses', N'/uploads/brands/images/Love & Roses.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (12, N'River Island', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (13, N'Rockett St George', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (14, N'self.', N'/uploads/brands/images/Self.png', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (15, N'Superdry', N'/uploads/brands/images/SUPERDRY.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (16, N'Ted Baker', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (17, N'THE SET', N'/uploads/brands/images/The Set.png', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (18, N'Threadbare', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (19, N'Yours Curve', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (20, N'Baker by Ted Baker', N'/uploads/brands/images/Baker by.png', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (21, N'Character', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (22, N'Gap', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (23, N'JoJo Maman Bébé', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (24, N'Lipsy Girl', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (25, N'Vanilla Underground', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (26, N'Furn', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (27, N'Yard', NULL, NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (28, N'NEVER FULLY DRESSED', N'/uploads/brands/images/NEVER FULLY DRESSED.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (29, N'MINT VELVET', N'/uploads/brands/images/MINT VELVET.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (30, N'Mini Boden', N'/uploads/brands/images/Mini Boden.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (31, N'B BY TED BAKER', N'/uploads/brands/images/B BY TED BAKER.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (32, N'POUR MOI', N'/uploads/brands/images/POUR MOI.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (33, N'SWEATY BETTY', N'/uploads/brands/images/SWEATY BETTY.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (34, N'CLARKS', N'/uploads/brands/images/CLARKS.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (35, N'SIMPLY BE', N'/uploads/brands/images/SIMPLY BE.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (36, N'Little Bird By Jools Oliver', N'/uploads/brands/images/Little Bird.png', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (37, N'Small Saints AllSaints', N'/uploads/brands/images/Small Saints.png', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (38, N'JOLIE MOI', N'/uploads/brands/images/JOLIE MOI.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (39, N'SKETCHERS', N'/uploads/brands/images/SKETCHERS.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (40, N'BODEN', N'/uploads/brands/images/BODEN.jpg', NULL);
INSERT @B ([BrandId], [BrandName], [ImageUrl], [VideoUrl]) VALUES (41, N'The North Face', N'/uploads/brands/images/The North Face.png', NULL);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (1, 1);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (2, 1);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (3, 1);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (4, 1);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (5, 1);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (6, 2);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (7, 2);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (8, 2);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (9, 2);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (10, 2);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (11, 2);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (12, 2);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (13, 2);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (14, 2);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (15, 2);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (16, 2);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (17, 2);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (18, 2);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (19, 2);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (17, 3);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (20, 3);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (21, 3);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (22, 3);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (23, 3);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (24, 3);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (25, 3);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (26, 4);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (27, 4);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (4, 5);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (15, 5);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (28, 5);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (29, 5);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (30, 5);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (31, 5);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (32, 5);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (33, 5);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (34, 5);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (35, 5);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (20, 6);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (36, 6);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (37, 6);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (3, 7);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (5, 7);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (6, 7);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (7, 7);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (8, 7);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (9, 7);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (11, 7);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (38, 7);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (39, 7);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (40, 7);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (14, 8);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (17, 8);
INSERT @L ([BrandId], [BrandCollectionId]) VALUES (41, 8);

DECLARE @identity bit=0, @before int, @new int;
BEGIN TRY
 BEGIN TRANSACTION;
 IF EXISTS (SELECT 1 FROM dbo.BrandCollections WITH (TABLOCKX,HOLDLOCK))
 OR EXISTS (SELECT 1 FROM dbo.BrandCollectionBrands WITH (TABLOCKX,HOLDLOCK))
 RAISERROR('Collections already exist. Nothing imported.',16,1);

 SELECT @before=COUNT(*) FROM dbo.Brands WITH (TABLOCKX,HOLDLOCK);
 DECLARE @Map TABLE (OldId int PRIMARY KEY, RealId int UNIQUE);
 INSERT @Map
 SELECT s.BrandId,b.BrandId FROM @B s JOIN dbo.Brands b
 ON LOWER(LTRIM(RTRIM(b.BrandName)))=LOWER(LTRIM(RTRIM(s.BrandName)));
 SELECT @new=41-COUNT(*) FROM @Map;
 SELECT @before AS ExistingBrands, 41-@new AS Matched, @new AS ToAdd,
 @before+@new AS ExpectedBrands, (SELECT COUNT(*) FROM dbo.Products) AS Products;
 IF @Apply=0
 BEGIN
   ROLLBACK;
   PRINT N'Перевірку завершено. Дані не змінено.';
   RETURN;
 END;
 UPDATE b SET ImageUrl=CASE WHEN NULLIF(LTRIM(RTRIM(b.ImageUrl)),N'') IS NULL THEN s.ImageUrl ELSE b.ImageUrl END,
 VideoUrl=CASE WHEN NULLIF(LTRIM(RTRIM(b.VideoUrl)),N'') IS NULL THEN s.VideoUrl ELSE b.VideoUrl END
 FROM dbo.Brands b JOIN @Map m ON b.BrandId=m.RealId JOIN @B s ON s.BrandId=m.OldId;
 INSERT dbo.Brands(BrandName,ImageUrl,VideoUrl)
 SELECT BrandName,ImageUrl,VideoUrl FROM @B s WHERE NOT EXISTS(SELECT 1 FROM @Map m WHERE m.OldId=s.BrandId);
 INSERT @Map
 SELECT s.BrandId,b.BrandId FROM @B s JOIN dbo.Brands b
 ON LOWER(LTRIM(RTRIM(b.BrandName)))=LOWER(LTRIM(RTRIM(s.BrandName)))
 WHERE NOT EXISTS(SELECT 1 FROM @Map m WHERE m.OldId=s.BrandId);
 IF (SELECT COUNT(*) FROM @Map)<>41 RAISERROR('Brand mapping failed.',16,1);
 SET IDENTITY_INSERT dbo.BrandCollections ON;
 SET @identity=1;
 INSERT dbo.BrandCollections(BrandCollectionId,CollectionName,ShowInNavigation,ShowOnBrandsPage)
 SELECT BrandCollectionId,CollectionName,ShowInNavigation,ShowOnBrandsPage FROM @C;
 SET IDENTITY_INSERT dbo.BrandCollections OFF;
 SET @identity=0;
 INSERT dbo.BrandCollectionBrands(BrandId,BrandCollectionId)
 SELECT m.RealId,l.BrandCollectionId FROM @L l JOIN @Map m ON m.OldId=l.BrandId;
 IF (SELECT COUNT(*) FROM dbo.BrandCollectionBrands)<>54 OR (SELECT COUNT(*) FROM dbo.BrandCollections)<>8
 OR (SELECT COUNT(*) FROM dbo.Brands)<>@before+@new RAISERROR('Unexpected counts.',16,1);
 COMMIT;
 SELECT (SELECT COUNT(*) FROM dbo.Brands) AS Brands, (SELECT COUNT(*) FROM dbo.BrandCollections) AS Collections,
 (SELECT COUNT(*) FROM dbo.BrandCollectionBrands) AS Links, (SELECT COUNT(*) FROM dbo.Products) AS Products;
END TRY
BEGIN CATCH
 IF @@TRANCOUNT>0 ROLLBACK;
 IF @identity=1 SET IDENTITY_INSERT dbo.BrandCollections OFF;
 DECLARE @Err nvarchar(2048)=ERROR_MESSAGE(); RAISERROR(N'%s',16,1,@Err);
END CATCH;
