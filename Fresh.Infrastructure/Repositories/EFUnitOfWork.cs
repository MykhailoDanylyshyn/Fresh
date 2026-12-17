
using Fresh.Domain.Entities;
using Fresh.Infrastructure.EF;
using Fresh.Application.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Fresh.Infrastructure.Repositories;

public class EFUnitOfWork(FreshContext db) : IUnitOfWork
{
    private IRepository<Brand>? _brands;
    private IRepository<Category>? _categories;
    private IRepository<Product>? _products;
    private IRepository<ColorProduct>? _colorProduct;
    private IRepository<SizeOption>? _sizes;
    private IRepository<ProductImage>? _productImages;
    private IRepository<ProductSize>? _productSizes;
    private IRepository<User>? _users;
    private IRepository<Order>? _orders;
    private IRepository<OrderItem>? _orderItems;
    private IRepository<Payment>? _payments;
    private IRepository<SeasonalCollection>? _seasonalCollections;
    private IRepository<CollectionProduct>? _collectionProducts;
    private IRepository<Cart>? _carts;
    private IRepository<CartItem>? _cartItems;
    private IBrandCollectionRepository? _brandCollections;
    private IRepository<BrandCollectionBrand>? _brandCollectionBrands;


    public IRepository<Brand> Brands =>
        _brands ??= new Repository<Brand>(db);

    public IBrandCollectionRepository BrandCollections =>
    _brandCollections ??= new BrandCollectionRepository(db);

    public IRepository<BrandCollectionBrand> BrandCollectionBrands =>
        _brandCollectionBrands ??= new Repository<BrandCollectionBrand>(db);

    public IRepository<Category> Categories =>
        _categories ??= new Repository<Category>(db);

    public IRepository<Product> Products =>
        _products ??= new Repository<Product>(db);

    public IRepository<ColorProduct> ColorProduct =>
        _colorProduct ??= new Repository<ColorProduct>(db);

    public IRepository<SizeOption> Sizes =>
        _sizes ??= new Repository<SizeOption>(db);

    public IRepository<ProductImage> ProductImages =>
        _productImages ??= new Repository<ProductImage>(db);

    public IRepository<ProductSize> ProductSizes =>
        _productSizes ??= new Repository<ProductSize>(db);

    public IRepository<User> Users =>
        _users ??= new Repository<User>(db);

    public IRepository<Order> Orders =>
        _orders ??= new Repository<Order>(db);

    public IRepository<OrderItem> OrderItems =>
        _orderItems ??= new Repository<OrderItem>(db);

    public IRepository<Payment> Payments =>
        _payments ??= new Repository<Payment>(db);

    public IRepository<SeasonalCollection> SeasonalCollections =>
        _seasonalCollections ??= new Repository<SeasonalCollection>(db);

    public IRepository<CollectionProduct> CollectionProducts =>
        _collectionProducts ??= new Repository<CollectionProduct>(db);

    public IRepository<Cart> Carts =>
    _carts ??= new Repository<Cart>(db);

    public IRepository<CartItem> CartItems =>
        _cartItems ??= new Repository<CartItem>(db);


    public async Task<bool> BrandHasProducts(int brandId)
    {
        return await db.Products.AnyAsync(p => p.BrandId == brandId);
    }

    public async Task<bool> CategoryHasProducts(int categoryId)
    {
        return await db.Products.AnyAsync(p => p.CategoryId == categoryId);
    }

    public async Task<bool> CategoryHasSizeOptions(int categoryId)
    {
        return await db.SizeOptions.AnyAsync(s => s.CategoryId == categoryId);
    }


    public async Task<bool> BrandBelongsToCollections(int brandId)
    {
        return await db.BrandCollectionBrands
            .AnyAsync(bcb => bcb.BrandId == brandId);
    }

    // Перевірка наявності бренду в колекції
    public async Task<bool> BrandIsInCollection(int collectionId, int brandId)
    {
        return await db.BrandCollectionBrands.AnyAsync(bcb =>
            bcb.BrandCollectionId == collectionId &&
            bcb.BrandId == brandId);
    }

    public async Task Save()
    {
        await db.SaveChangesAsync();
    }
}








