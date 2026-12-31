using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Fresh.Application.UseCases;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using LoginRequest = Fresh.Application.DTOs.LoginRequest;
using RegisterRequest = Fresh.Application.DTOs.RegisterRequest;


namespace Fresh.WebApi.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private readonly RegisterUserUseCase _registerUserUseCase;
    private readonly LoginUserUseCase _loginUserUseCase;
    private readonly IUnitOfWork _unitOfWork;

    public AuthController(
    RegisterUserUseCase registerUserUseCase,
    LoginUserUseCase loginUserUseCase,
    IUnitOfWork unitOfWork)
    {
        _registerUserUseCase = registerUserUseCase;
        _loginUserUseCase = loginUserUseCase;
        _unitOfWork = unitOfWork;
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

    // Отримання профілю авторизованого користувача
    [Authorize]
    [HttpGet("profile")]
    public async Task<IActionResult> GetProfile()
    {
        var userIdClaim = User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var user = await _unitOfWork.Users.Get(userId);

        if (user == null)
            return NotFound(new { message = "Користувача не знайдено." });

        return Ok(new
        {
            user.FirstName,
            user.LastName,
            user.Email,
            user.Phone,
            user.Country,
            user.City,
            user.Street,
            user.Building,
            user.Apartment,
            user.PostalCode
        });
    }

    // Оновлення профілю та адреси доставки
    [Authorize]
    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile(
        [FromBody] UpdateProfileRequestDto request)
    {
        var userIdClaim = User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (!int.TryParse(userIdClaim, out var userId))
            return Unauthorized();

        var user = await _unitOfWork.Users.Get(userId);

        if (user == null)
            return NotFound(new { message = "Користувача не знайдено." });

        if (string.IsNullOrWhiteSpace(request.FirstName) ||
            string.IsNullOrWhiteSpace(request.LastName) ||
            string.IsNullOrWhiteSpace(request.Phone) ||
            string.IsNullOrWhiteSpace(request.Country) ||
            string.IsNullOrWhiteSpace(request.City) ||
            string.IsNullOrWhiteSpace(request.Street) ||
            string.IsNullOrWhiteSpace(request.Building) ||
            string.IsNullOrWhiteSpace(request.PostalCode))
        {
            return BadRequest(new
            {
                message = "Заповніть усі обов'язкові поля."
            });
        }

        user.FirstName = request.FirstName.Trim();
        user.LastName = request.LastName.Trim();
        user.Phone = request.Phone.Trim();
        user.Country = request.Country.Trim();
        user.City = request.City.Trim();
        user.Street = request.Street.Trim();
        user.Building = request.Building.Trim();
        user.Apartment = request.Apartment?.Trim();
        user.PostalCode = request.PostalCode.Trim();

        _unitOfWork.Users.Update(user);
        await _unitOfWork.Save();

        return Ok(new
        {
            message = "Профіль успішно оновлено."
        });
    }

}