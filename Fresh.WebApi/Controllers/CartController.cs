using Fresh.Application.DTOs;
using Fresh.Application.Carts.DTOs;
using Fresh.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace Fresh.WebApi.Controllers;

[ApiController]
[Route("api/cart")]
[Authorize]
public sealed class CartController : ControllerBase
{
    private readonly ICartService _cartService;

    public CartController(ICartService cartService)
    {
        _cartService = cartService;
    }

    // Отримання кошика авторизованого користувача
    [HttpGet]
    public async Task<ActionResult<CartDTO>> GetCart()
    {
        var userId = GetUserId();
        var cart = await _cartService.GetCart(userId);

        return Ok(cart ?? new CartDTO());
    }

    // Додавання товару до кошика
    [HttpPost("items")]
    public async Task<ActionResult<CartDTO>> AddItem(
        [FromBody] CartItemRequestDto request)
    {
        if (request.ProductSizeId <= 0 || request.Quantity <= 0)
            return BadRequest(new { message = "Некоректні дані товару." });

        try
        {
            await _cartService.AddToCart(
                GetUserId(),
                request.ProductSizeId,
                request.Quantity);

            var cart = await _cartService.GetCart(GetUserId());

            return Ok(cart ?? new CartDTO());
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // Об'єднання гостьового кошика з кошиком авторизованого користувача
    [HttpPost("merge")]
    public async Task<ActionResult<CartDTO>> MergeCart(
        [FromBody] List<CartItemRequestDto> items)
    {
        if (items == null)
            return BadRequest(new { message = "Кошик порожній або має некоректний формат." });

        if (items.Any(i => i.ProductSizeId <= 0 || i.Quantity <= 0))
            return BadRequest(new { message = "Некоректні дані товару." });

        try
        {
            var userId = GetUserId();

            await _cartService.MergeCart(userId, items);

            var cart = await _cartService.GetCart(userId);

            return Ok(cart ?? new CartDTO());
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // Зміна кількості товару в кошику
    [HttpPut("items/{cartItemId:int}")]
    public async Task<ActionResult<CartDTO>> UpdateItem(
        int cartItemId,
        [FromBody] UpdateCartItemRequest request)
    {
        if (cartItemId <= 0 || request.Quantity <= 0)
            return BadRequest(new { message = "Некоректна кількість товару." });

        try
        {
            await _cartService.UpdateCartItem(
                GetUserId(),
                cartItemId,
                request.Quantity);

            var cart = await _cartService.GetCart(GetUserId());

            return Ok(cart ?? new CartDTO());
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // Видалення товару з кошика
    [HttpDelete("items/{cartItemId:int}")]
    public async Task<ActionResult<CartDTO>> RemoveItem(int cartItemId)
    {
        try
        {
            await _cartService.RemoveCartItem(GetUserId(), cartItemId);

            var cart = await _cartService.GetCart(GetUserId());

            return Ok(cart ?? new CartDTO());
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // Очищення кошика
    [HttpDelete("items")]
    public async Task<ActionResult> ClearCart()
    {
        await _cartService.ClearCart(GetUserId());

        return NoContent();
    }

    // Отримання UserId з JWT-токена
    private int GetUserId()
    {
        var userIdClaim = User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (!int.TryParse(userIdClaim, out var userId))
            throw new UnauthorizedAccessException("Не вдалося визначити користувача.");

        return userId;
    }
}

// DTO для зміни кількості товару
public sealed record UpdateCartItemRequest(int Quantity);