using Fresh.Domain.Enums;

namespace Fresh.Application.Orders.DTOs;

public class CreateOrderRequestDto
{
    public PaymentMethod PaymentMethod { get; set; }
}