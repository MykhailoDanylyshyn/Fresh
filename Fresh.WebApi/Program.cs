using Freas.Infrastructure.Authentication;
using Fresh.Application.Abstractions;
using Fresh.Application.Interfaces;
using Fresh.Application.UseCases;
using Fresh.Infrastructure.Authentication;
using Fresh.Infrastructure.EF;
using Fresh.Infrastructure.Repositories;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Fresh.Infrastructure.Extensions;

using System.Globalization;
using Fresh.WebApi;
using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Localization;

var builder = WebApplication.CreateBuilder(args);


// Реєстрація контролерів та OpenAPI

builder.Services.AddLocalization();
builder.Services.AddControllers()
    .AddDataAnnotationsLocalization(options =>
        options.DataAnnotationLocalizerProvider = (_, factory) => factory.Create(typeof(ApiResources)));
builder.Services.AddOpenApi();
// Прив'язка налаштувань JWT із секції "JwtSettings"
builder.Services.Configure<JwtSettings>(
    builder.Configuration.GetSection(JwtSettings.SectionName));
// Налаштування підключення до локальної бази даних SQLite
builder.Services.AddDbContext<FreshContext>(options =>
    options.UseSqlServer(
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

// Реєстрація сервісів
builder.Services.AddApplicationServices();

// Реєстрація AutoMapper
builder.Services.AddFreshAutoMapper();

// Реєстрація авторизації
builder.Services.AddAuthorization();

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
builder.Services.AddProblemDetails(options =>
{
    options.CustomizeProblemDetails = context =>
    {
        var localizer = context.HttpContext.RequestServices.GetRequiredService<IStringLocalizer<ApiResources>>();
        var status = context.ProblemDetails.Status;
        var resourcePrefix = status is >= 400 and <= 599 ? $"Errors.{status}" : "Errors.Generic";

        context.ProblemDetails.Title = localizer[$"{resourcePrefix}.Title"];
        context.ProblemDetails.Detail = localizer[$"{resourcePrefix}.Detail"];
        context.ProblemDetails.Extensions["traceId"] = context.HttpContext.TraceIdentifier;
    };
});
builder.Services.Configure<RequestLocalizationOptions>(options =>
{
    var supportedCultures = new[]
    {
        CultureInfo.GetCultureInfo("uk"),
        CultureInfo.GetCultureInfo("en"),
        CultureInfo.GetCultureInfo("ru")
    };

    options.DefaultRequestCulture = new RequestCulture("uk");
    options.SupportedCultures = supportedCultures;
    options.SupportedUICultures = supportedCultures;
    options.ApplyCurrentCultureToResponseHeaders = true;
});

var app = builder.Build();

app.UseRequestLocalization();


app.UseExceptionHandler();
app.UseStatusCodePages();

// Увімкнення OpenAPI у середовищі розробки
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Підключення CORS до основного конвеєра запитів
app.UseCors("AllowClient");

app.UseStaticFiles();

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();