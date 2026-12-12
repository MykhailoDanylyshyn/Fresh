using Fresh.Application.DTOs;
using Fresh.Application.UseCases;
using Fresh.Domain.Exceptions;
using Microsoft.AspNetCore.Mvc;
using LoginRequest = Fresh.Application.DTOs.LoginRequest;
using RegisterRequest = Fresh.Application.DTOs.RegisterRequest;

namespace Fresh.WebApi.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private readonly RegisterUserUseCase _registerUserUseCase;
    private readonly LoginUserUseCase _loginUserUseCase;

    public AuthController(
        RegisterUserUseCase registerUserUseCase,
        LoginUserUseCase loginUserUseCase)
    {
        _registerUserUseCase = registerUserUseCase;
        _loginUserUseCase = loginUserUseCase;
    }

    // Ендпоінт реєстрації нового користувача (POST /api/auth/register)
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(
        [FromBody] RegisterRequest request,
        CancellationToken ct)
    {
        try
        {
            var result = await _registerUserUseCase.ExecuteAsync(request, ct);
            return Created(string.Empty, result); // 201 Created (або Ok(result) для 200)
        }
        catch (ConflictException ex)
        {
            return Conflict(new { message = ex.Message }); // 409 Conflict
        }
    }

    // Ендпоінт входу користувача в систему (POST /api/auth/login)
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(
        [FromBody] LoginRequest request,
        CancellationToken ct)
    {
        try
        {
            var result = await _loginUserUseCase.ExecuteAsync(request, ct);
            return Ok(result); // 200 OK
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { message = ex.Message }); // 401 Unauthorized
        }
    }
}