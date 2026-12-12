using Fresh.Application.Abstractions;
using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;

namespace Fresh.Application.UseCases;

public sealed class LoginUserUseCase
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IJwtTokenGenerator _tokenGenerator;

    public LoginUserUseCase(
        IUserRepository userRepository,
        IPasswordHasher passwordHasher,
        IJwtTokenGenerator tokenGenerator)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _tokenGenerator = tokenGenerator;
    }
    
    // Авторизує користувача по Email чи логіну, перевіряє пароль та вертає JWT-токен
    public async Task<AuthResponse> ExecuteAsync(LoginRequest request, CancellationToken ct = default)
    {
        var identifier = request.EmailOrUserName.Trim();
        var user = await _userRepository.GetByEmailOrUserNameAsync(identifier.ToLowerInvariant(), identifier, ct);

        if (user is null || !_passwordHasher.VerifyPassword(request.Password, user.Password, user.Salt))
        {
            throw new UnauthorizedAccessException("Invalid credentials.");
        }

        var token = _tokenGenerator.GenerateToken(user);
        return new AuthResponse(user.UserId, user.Email, user.Login, user.Role.ToString(), token);
    }
}