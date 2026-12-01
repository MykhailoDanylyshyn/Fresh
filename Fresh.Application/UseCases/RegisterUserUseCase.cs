using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Fresh.Domain.constatns;
using Fresh.Domain.Entities;

public class RegisterUserUseCase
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

    public async Task<AuthResponse> ExecuteAsync(RegisterRequest request, CancellationToken ct = default)
    {
        var normalizedEmail = request.Email.Trim().ToLowerInvariant();
        var normalizedUserName = request.UserName.Trim();

        bool exists = await _userRepository.ExistsByEmailOrUserNameAsync(normalizedEmail, normalizedUserName, ct);
        if (exists)
        {
            throw new ConflictException("User with this email or username already exists.");
        }

        var user = new User
        {
            Email = normalizedEmail,
            UserName = normalizedUserName,
            PasswordHash = _passwordHasher.HashPassword(request.Password),
            Role = Roles.Customer
        };

        await _userRepository.AddAsync(user, ct);

        var token = _tokenGenerator.GenerateToken(user);
        return new AuthResponse(user.Id, user.Email, user.UserName, user.Role, token);
    }
}