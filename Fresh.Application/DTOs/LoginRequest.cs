namespace Fresh.Application.DTOs;

public sealed record LoginRequest(string EmailOrUserName, string Password);