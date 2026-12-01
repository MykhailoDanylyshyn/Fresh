using Fresh.Application.DTOs;
using Fresh.Application.UseCases;
using Microsoft.AspNetCore.Mvc;
using LoginRequest = Fresh.Application.DTOs.LoginRequest;

namespace Fresh.WebApi.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private readonly LoginUserUseCase _loginUserUseCase;

    public AuthController(LoginUserUseCase loginUserUseCase)
    {
        _loginUserUseCase = loginUserUseCase;
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(
        [FromBody] LoginRequest request,
        CancellationToken ct)
    {
        try
        {
            var result = await _loginUserUseCase.ExecuteAsync(request, ct);
            return Ok(result);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { message = ex.Message });
        }
    }
}