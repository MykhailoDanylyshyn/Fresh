using Fresh.Application.Interfaces;
using Fresh.Domain.Entities;
using Fresh.Infrastructure.EF;
using Microsoft.EntityFrameworkCore;

namespace Fresh.Infrastructure.Repositories;

/// <summary>
/// Репозиторій для роботи з користувачами в базі даних SQLite через Entity Framework Core.
/// </summary>
public sealed class UserRepository : IUserRepository
{
    private readonly FreshContext _context;

    public UserRepository(FreshContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Шукає користувача за нормалізованим Email або за Login.
    /// </summary>
    public async Task<User?> GetByEmailOrUserNameAsync(
        string email,
        string userName,
        CancellationToken ct = default)
    {
        var normalizedEmail = email.Trim().ToLowerInvariant();
        var normalizedUserName = userName.Trim();

        return await _context.Users
            .FirstOrDefaultAsync(
                u => u.Email.ToLower() == normalizedEmail || u.Login == normalizedUserName,
                ct);
    }

    /// <summary>
    /// Перевіряє, чи існує вже користувач із таким Email або Login.
    /// </summary>
    public async Task<bool> ExistsByEmailOrUserNameAsync(
        string email,
        string userName,
        CancellationToken ct = default)
    {
        var normalizedEmail = email.Trim().ToLowerInvariant();
        var normalizedUserName = userName.Trim();

        return await _context.Users
            .AnyAsync(
                u => u.Email.ToLower() == normalizedEmail || u.Login == normalizedUserName,
                ct);
    }

    /// <summary>
    /// Додає нового користувача до контексту та зберігає зміни в базі даних.
    /// </summary>
    public async Task AddAsync(User user, CancellationToken ct = default)
    {
        await _context.Users.AddAsync(user, ct);
        await _context.SaveChangesAsync(ct);
    }
}