using Fresh.Application.Abstractions;
using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Fresh.Domain.Entities;
using Fresh.Domain.Enums;

namespace Fresh.Application.UseCases;

public sealed class RegisterUserUseCase
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtTokenGenerator _tokenGenerator;

    public RegisterUserUseCase(
        IUserRepository userRepository,
        IPasswordHasher passwordHasher,
        IJwtTokenGenerator tokenGenerator)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _tokenGenerator = tokenGenerator;
    }

    // Регеструє нового користувача: перевіряє уникальність, хешує пароль, зберігає в БД та видає токен
    public async Task<AuthResponse> ExecuteAsync(RegisterRequest request, CancellationToken ct = default)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var normalizedLogin = request.Login.Trim();

        bool exists = await _userRepository.ExistsByEmailOrUserNameAsync(normalizedEmail, normalizedLogin, ct);
        if (exists)
        {
            throw new ConflictException("User with this email or login already exists.");
        }

        var (hash, salt) = _passwordHasher.HashPassword(request.Password);

        var user = new User
        {
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Login = normalizedLogin,
            Email = normalizedEmail,
            Phone = request.Phone.Trim(),
            Password = hash,
            Salt = salt,
            Role = UserRole.Customer,
            CreatedAt = DateTime.UtcNow,
            IsActive = true,
            Country = request.Country.Trim(),
            City = request.City.Trim(),
            Street = request.Street.Trim(),
            Building = request.Building.Trim(),
            Apartment = request.Apartment?.Trim(),
            PostalCode = request.PostalCode.Trim()
        };

        await _userRepository.AddAsync(user, ct);

        var token = _tokenGenerator.GenerateToken(user);
        return new AuthResponse(user.UserId, user.Email, user.Login, user.Role.ToString(), token);
    }
}