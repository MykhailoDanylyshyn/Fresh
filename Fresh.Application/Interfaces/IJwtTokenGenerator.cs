using Fresh.Domain.Entities;

namespace Fresh.Application.Interfaces;

public interface IJwtTokenGenerator
{
    string GenerateToken(User user);
}