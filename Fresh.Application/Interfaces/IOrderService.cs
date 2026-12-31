using Fresh.Application.Orders.DTOs;

namespace Fresh.Application.Interfaces;

public interface IOrderService
{
    Task<OrderDTO> CreateOrder(int userId, CreateOrderRequestDto request);
    Task<IEnumerable<OrderDTO>> GetOrders(int userId);
}