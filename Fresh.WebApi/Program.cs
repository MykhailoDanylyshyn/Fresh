using Fresh.Application.Interfaces;
using Fresh.Infrastructure.EF;
using Fresh.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;
using Fresh.Infrastructure.Extensions;


var builder = WebApplication.CreateBuilder(args);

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
