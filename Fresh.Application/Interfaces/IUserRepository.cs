using Fresh.Domain.Entities;

namespace Fresh.Application.Interfaces;

public interface IUserRepository
{
    Task<User?> GetByEmailOrUserNameAsync(string email, string userName, CancellationToken ct = default);
    Task<bool> ExistsByEmailOrUserNameAsync(string email, string userName, CancellationToken ct = default);
    Task AddAsync(User user, CancellationToken ct = default);
}