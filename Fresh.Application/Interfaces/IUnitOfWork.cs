using Fresh.Domain.Entities;

namespace Fresh.Application.Interfaces;

public interface IUnitOfWork
{
    IRepository<Brand> Brands { get; }
    IBrandCollectionRepository BrandCollections { get; }
    IRepository<BrandCollectionBrand> BrandCollectionBrands { get; }
    IRepository<Category> Categories { get; }
    IRepository<Product> Products { get; }
    IRepository<ColorProduct> ColorProduct { get; }
    IRepository<SizeOption> Sizes { get; }
    IRepository<ProductImage> ProductImages { get; }
    IRepository<ProductSize> ProductSizes { get; }
    IRepository<User> Users { get; }
    IRepository<Order> Orders { get; }
    IRepository<OrderItem> OrderItems { get; }
    IRepository<Payment> Payments { get; }
    IRepository<SeasonalCollection> SeasonalCollections { get; }
    IRepository<CollectionProduct> CollectionProducts { get; }
    IRepository<Cart> Carts { get; }
    IRepository<CartItem> CartItems { get; }

    Task<bool> BrandHasProducts(int brandId);
    Task<bool> CategoryHasProducts(int categoryId);

    Task<bool> CategoryHasSizeOptions(int categoryId);

    Task<bool> BrandBelongsToCollections(int brandId);
    Task<bool> BrandIsInCollection(int collectionId, int brandId);


    Task Save();
}