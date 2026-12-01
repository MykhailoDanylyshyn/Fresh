namespace Fresh.Application.DTOs;

public record AuthResponse(Guid UserId, string Email, string UserName, string Role, string Token);