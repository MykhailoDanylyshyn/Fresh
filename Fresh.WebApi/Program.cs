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

builder.Services.AddLocalization();
builder.Services.AddControllers()
    .AddDataAnnotationsLocalization(options =>
        options.DataAnnotationLocalizerProvider = (_, factory) => factory.Create(typeof(ApiResources)));
builder.Services.AddOpenApi();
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
builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Налаштування підключення до бази даних.
builder.Services.AddDbContext<FreshContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")));


// Реєстрація патерну Unit of Work.
builder.Services.AddScoped<IUnitOfWork, EFUnitOfWork>();

// Реєстрація сервісів.
builder.Services.AddApplicationServices();

// Реєстрація AutoMapper.
builder.Services.AddFreshAutoMapper();




var app = builder.Build();

app.UseRequestLocalization();
app.UseExceptionHandler();
app.UseStatusCodePages();



// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}
// test comment
app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();
