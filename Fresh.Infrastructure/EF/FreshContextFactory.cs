using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

namespace Fresh.Infrastructure.EF;

public class FreshContextFactory : IDesignTimeDbContextFactory<FreshContext>
{
    public FreshContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<FreshContext>();

        var cwd = Directory.GetCurrentDirectory();
        var root = new[] { cwd, Path.Combine(cwd, "Fresh.WebApi"), Path.Combine(cwd, "../Fresh.WebApi") }
            .First(dir => File.Exists(Path.Combine(dir, "Fresh.WebApi.csproj")));
        var env = Environment.GetEnvironmentVariable("DOTNET_ENVIRONMENT")
            ?? Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Production";
        var config = new ConfigurationBuilder().SetBasePath(Path.GetFullPath(root))
            .AddJsonFile("appsettings.json")
            .AddJsonFile($"appsettings.{env}.json", optional: true).Build();
        var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")
            ?? config.GetConnectionString("DefaultConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
            throw new InvalidOperationException("Set ConnectionStrings__DefaultConnection for SQL Server.");

        optionsBuilder.UseSqlServer(connectionString);

        return new FreshContext(optionsBuilder.Options);
    }
}