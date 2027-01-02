using Fresh.Domain.Enums;

namespace Fresh.Application.Orders.DTOs;

public class OrderDTO
{
    public int OrderId { get; set; }
    public string OrderNumber { get; set; } = string.Empty;

    public OrderStatus OrderStatus { get; set; }

    public decimal TotalAmount { get; set; }

    public PaymentMethod PaymentMethod { get; set; }
    public PaymentStatus PaymentStatus { get; set; }

    public DateTime CreatedAt { get; set; }
}