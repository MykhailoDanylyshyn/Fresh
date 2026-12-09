using Freas.Infrastructure.Authentication;
using Fresh.Application.Abstractions;
using Fresh.Application.Interfaces;
using Fresh.Application.UseCases;
using Fresh.Infrastructure.Authentication;
using Fresh.Infrastructure.EF;
using Fresh.Infrastructure.Repositories;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);


// Реєстрація контролерів та OpenAPI
builder.Services.AddControllers();
builder.Services.AddOpenApi();
// Прив'язка налаштувань JWT із секції "JwtSettings"
builder.Services.Configure<JwtSettings>(
    builder.Configuration.GetSection(JwtSettings.SectionName));
// Налаштування підключення до локальної бази даних SQLite
builder.Services.AddDbContext<FreshContext>(options =>
    options.UseSqlite(
        builder.Configuration.GetConnectionString("DefaultConnection")));

// Реєстрація репозиторіїв та UseCase для товарів
builder.Services.AddScoped<IProductReadRepository, ProductReadRepository>();
builder.Services.AddScoped<GetProductByIdUseCase>();

// Реєстрація репозиторію користувачів, сервісів паролів/JWT та UseCase авторизації
// Замініть UserRepository, PasswordHasher і JwtTokenGenerator на фактичні назви ваших класів реалізації
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IPasswordHasher, Pbkdf2PasswordHasher>();
builder.Services.AddScoped<IJwtTokenGenerator, JwtTokenGenerator>();
builder.Services.AddScoped<RegisterUserUseCase>();
builder.Services.AddScoped<LoginUserUseCase>();

// Реєстрація патерну Unit of Work
builder.Services.AddScoped<IUnitOfWork, EFUnitOfWork>();

// Зчитування дозволених origins клієнта та адмінки з appsettings.json
var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? [];

// Налаштування політики CORS на основі конфігурації
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowClient", policy =>
        policy.WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod());
});

var app = builder.Build();

// Увімкнення OpenAPI у середовищі розробки
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Підключення CORS до основного конвеєра запитів
app.UseCors("AllowClient");

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();