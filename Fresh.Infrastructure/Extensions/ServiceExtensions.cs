using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Fresh.Infrastructure.Services;
using Microsoft.Extensions.DependencyInjection;

namespace Fresh.Infrastructure.Extensions
{
    public static class ServiceExtensions
    {
        public static void AddApplicationServices(this IServiceCollection services)
        {
            services.AddScoped<IService<BrandDTO>, BrandService>();
            services.AddScoped<IService<CategoryDTO>, CategoryService>();
            services.AddScoped<ICartService, CartService>();
            services.AddScoped<IWishlistService, WishlistService>();
            services.AddScoped<IProductCatalogService, ProductCatalogService>();
            services.AddScoped<IProductManagementService, ProductManagementService>();
            services.AddScoped<IBrandCollectionService, BrandCollectionService>();
            services.AddScoped<IOrderService, OrderService>();
        }
    }
}
