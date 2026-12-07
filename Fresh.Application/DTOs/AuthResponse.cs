namespace Fresh.Application.DTOs;

public sealed record AuthResponse(
    int UserId,
    string Email,
    string Login,
    string Role,
    string Token
);