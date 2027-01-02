using Microsoft.EntityFrameworkCore;
using Fresh.Domain.Entities;


namespace Fresh.Infrastructure.EF
{
    public class FreshContext : DbContext
    {
        public FreshContext(DbContextOptions<FreshContext> options)
                   : base(options)
        {
        }

        public DbSet<Brand> Brands => Set<Brand>();
        public DbSet<BrandCollection> BrandCollections { get; set; }
        public DbSet<BrandCollectionBrand> BrandCollectionBrands { get; set; }
        public DbSet<Category> Categories => Set<Category>();
        public DbSet<Product> Products => Set<Product>();
        public DbSet<ColorProduct> Colors => Set<ColorProduct>();
        public DbSet<SizeOption> SizeOptions => Set<SizeOption>();
        public DbSet<ProductImage> ProductImages => Set<ProductImage>();
        public DbSet<ProductSize> ProductSizes => Set<ProductSize>();
        public DbSet<User> Users => Set<User>();
        public DbSet<Order> Orders => Set<Order>();
        public DbSet<OrderItem> OrderItems => Set<OrderItem>();
        public DbSet<Payment> Payments => Set<Payment>();
        public DbSet<SeasonalCollection> SeasonalCollections => Set<SeasonalCollection>();
        public DbSet<CollectionProduct> CollectionProducts => Set<CollectionProduct>();
        public DbSet<Cart> Carts => Set<Cart>();
        public DbSet<CartItem> CartItems => Set<CartItem>();
        public DbSet<WishlistItem> WishlistItems => Set<WishlistItem>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<WishlistItem>(item =>
            {
                item.HasKey(i => new { i.UserId, i.ProductId });
                item.HasOne<User>().WithMany().HasForeignKey(i => i.UserId);
                item.HasOne(i => i.Product).WithMany().HasForeignKey(i => i.ProductId);
            });

            // Забезпечуємо унікальність коду товару
            modelBuilder.Entity<Product>()
                .HasIndex(p => p.ProductCode)
                .IsUnique();

            // Встановлюємо точність ціни товару
            modelBuilder.Entity<Product>()
                .Property(p => p.Price)
                .HasPrecision(18, 2);

            // Забороняємо повторення однакових розмірів для одного товару
            modelBuilder.Entity<ProductSize>()
                .HasIndex(ps => new { ps.ProductId, ps.SizeId })
                .IsUnique();

            // Забороняємо дублювання товарів в одній колекції
            modelBuilder.Entity<CollectionProduct>()
                .HasIndex(cp => new { cp.CollectionId, cp.ProductId })
                .IsUnique();

            // Забезпечуємо унікальність логіна користувача
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Login)
                .IsUnique();

            // Забезпечуємо унікальність електронної пошти
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            // Забезпечуємо унікальність номера замовлення
            modelBuilder.Entity<Order>()
                .HasIndex(o => o.OrderNumber)
                .IsUnique();

            // Встановлюємо точність загальної суми замовлення
            modelBuilder.Entity<Order>()
                .Property(o => o.TotalAmount)
                .HasPrecision(18, 2);

            // Встановлюємо точність ціни товару в замовленні
            modelBuilder.Entity<OrderItem>()
                .Property(oi => oi.UnitPrice)
                .HasPrecision(18, 2);

            // Встановлюємо точність суми платежу
            modelBuilder.Entity<Payment>()
                .Property(p => p.Amount)
                .HasPrecision(18, 2);

            // Встановлюємо точність відсотка знижки
            modelBuilder.Entity<SeasonalCollection>()
                .Property(c => c.DiscountPercent)
                .HasPrecision(5, 2);

            // Обмежуємо розмір знижки від 0 до 100 відсотків
            modelBuilder.Entity<SeasonalCollection>()
                .ToTable(t => t.HasCheckConstraint(
                    "CK_SeasonalCollection_DiscountPercent",
                    "[DiscountPercent] >= 0 AND [DiscountPercent] <= 100"));

            // Встановлюємо заборону на ціну з -
            modelBuilder.Entity<Product>()
               .ToTable(t => t.HasCheckConstraint(
                    "CK_Product_Price",
                     "[Price] >= 0"));

            // Забороняємо від'ємну кількість товару на складі
            modelBuilder.Entity<ProductSize>()
                .ToTable(t => t.HasCheckConstraint(
                    "CK_ProductSize_StockQuantity",
                    "[StockQuantity] >= 0"));

            // Забороняємо нульову та від'ємну кількість товару в замовленні
            modelBuilder.Entity<OrderItem>()
                .ToTable(t => t.HasCheckConstraint(
                    "CK_OrderItem_Quantity",
                    "[Quantity] > 0"));

            modelBuilder.Entity<CollectionProduct>()
           .HasOne(cp => cp.SeasonalCollection)
            .WithMany(sc => sc.CollectionProducts)
            .HasForeignKey(cp => cp.CollectionId);

            // Один користувач має одну корзину
            modelBuilder.Entity<Cart>()
                .HasOne(c => c.User)
                .WithOne()
                .HasForeignKey<Cart>(c => c.UserId);

            // Одна корзина містить багато товарів
            modelBuilder.Entity<Cart>()
                .HasMany(c => c.Items)
                .WithOne(ci => ci.Cart)
                .HasForeignKey(ci => ci.CartId)
                .OnDelete(DeleteBehavior.Cascade);

            // Забороняємо дублювання товару одного розміру в кошику
            modelBuilder.Entity<CartItem>()
                .HasIndex(ci => new { ci.CartId, ci.ProductSizeId })
                .IsUnique();

            // Зв'язок Brand і BrandCollection через проміжну таблицю
            modelBuilder.Entity<BrandCollectionBrand>()
                .HasKey(bcb => new { bcb.BrandId, bcb.BrandCollectionId });

            modelBuilder.Entity<BrandCollectionBrand>()
                .HasOne(bcb => bcb.Brand)
                .WithMany(b => b.BrandCollections)
                .HasForeignKey(bcb => bcb.BrandId);

            modelBuilder.Entity<BrandCollectionBrand>()
                .HasOne(bcb => bcb.BrandCollection)
                .WithMany(bc => bc.Brands)
                .HasForeignKey(bcb => bcb.BrandCollectionId);

            modelBuilder.Entity<BrandCollection>()
                .Property(bc => bc.ShowInNavigation)
                .HasDefaultValue(false);

            modelBuilder.Entity<BrandCollection>()
                .Property(bc => bc.ShowOnBrandsPage)
                .HasDefaultValue(true);

            // Налаштовуємо зв'язок ProductSize і SizeOption
            modelBuilder.Entity<ProductSize>()
                .HasOne(ps => ps.SizeOption)
                .WithMany(so => so.ProductSizes)
                .HasForeignKey(ps => ps.SizeId)
                .OnDelete(DeleteBehavior.NoAction);
        }

    }
}
