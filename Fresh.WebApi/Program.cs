
using System.Globalization;
using Fresh.WebApi;
using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Localization;
using Fresh.Application.Interfaces;
using Fresh.Infrastructure.EF;
using Fresh.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;
using Fresh.Infrastructure.Extensions;

var builder = WebApplication.CreateBuilder(args);

// Локалізація
builder.Services.AddLocalization();

// Контролери та локалізація повідомлень
builder.Services.AddControllers()
    .AddDataAnnotationsLocalization(options =>
        options.DataAnnotationLocalizerProvider =
            (_, factory) => factory.Create(typeof(ApiResources)));

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Обробка помилок
builder.Services.AddProblemDetails(options =>
{
    options.CustomizeProblemDetails = context =>
    {
        var localizer = context.HttpContext.RequestServices
            .GetRequiredService<IStringLocalizer<ApiResources>>();

        var status = context.ProblemDetails.Status;

        var resourcePrefix = status is >= 400 and <= 599
            ? $"Errors.{status}"
            : "Errors.Generic";

        context.ProblemDetails.Title =
            localizer[$"{resourcePrefix}.Title"];

        context.ProblemDetails.Detail =
            localizer[$"{resourcePrefix}.Detail"];

        context.ProblemDetails.Extensions["traceId"] =
            context.HttpContext.TraceIdentifier;
    };
});

// Налаштування мов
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

// Підключення до бази даних
builder.Services.AddDbContext<FreshContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")));

// Реєстрація Unit of Work
builder.Services.AddScoped<IUnitOfWork, EFUnitOfWork>();

// Реєстрація сервісів
builder.Services.AddApplicationServices();

// Реєстрація AutoMapper
builder.Services.AddFreshAutoMapper();

var app = builder.Build();

// Middleware локалізації
app.UseRequestLocalization();

// Обробка помилок
app.UseExceptionHandler();
app.UseStatusCodePages();

// Swagger тільки в режимі Development
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
