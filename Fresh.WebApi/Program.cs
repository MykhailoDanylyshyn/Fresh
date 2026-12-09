using Fresh.Application.Interfaces;
using Fresh.Application.UseCases;
using Fresh.Infrastructure.EF;
using Fresh.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;


var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

// Налаштування підключення до бази даних.
builder.Services.AddDbContext<FreshContext>(options =>
    options.UseSqlite(
        builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<IProductReadRepository, ProductReadRepository>();
builder.Services.AddScoped<GetProductByIdUseCase>();

// Реєстрація патерну Unit of Work.
builder.Services.AddScoped<IUnitOfWork, EFUnitOfWork>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowClient", policy =>
        policy.WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod());
});

// После app.Build():


var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}


app.UseCors("AllowClient");

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
