using Fresh.Application.Interfaces;
using Fresh.Application.Orders.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace Fresh.WebApi.Controllers;

[ApiController]
[Route("api/orders")]
[Authorize]
public sealed class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    // Створення замовлення
    [HttpPost]
    public async Task<ActionResult<OrderDTO>> CreateOrder(
        [FromBody] CreateOrderRequestDto request)
    {
        try
        {
            var userId = GetUserId();

            var order = await _orderService.CreateOrder(userId, request);

            return Ok(order);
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

    // Отримання списку замовлень користувача
    [HttpGet]
    public async Task<ActionResult<IEnumerable<OrderDTO>>> GetOrders()
    {
        try
        {
            var userId = GetUserId();

            var orders = await _orderService.GetOrders(userId);

            return Ok(orders);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // Отримання UserId з JWT-токена
    private int GetUserId()
    {
        var userIdClaim = User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (!int.TryParse(userIdClaim, out var userId))
            throw new UnauthorizedAccessException(
                "Не вдалося визначити користувача.");

        return userId;
    }
}
