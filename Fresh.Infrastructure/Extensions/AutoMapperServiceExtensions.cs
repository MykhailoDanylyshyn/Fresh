using Microsoft.Extensions.DependencyInjection;
using Fresh.Application.Profiles;

namespace Fresh.Infrastructure.Extensions;

public static class AutoMapperServiceExtensions
{
    public static void AddFreshAutoMapper(this IServiceCollection services)
    {
    
        services.AddAutoMapper(cfg =>
        {
            cfg.AddProfile<FreshProfile>();
        });
    }
}