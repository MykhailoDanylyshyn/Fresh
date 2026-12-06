using Fresh.Application.Carts.DTOs;

namespace Fresh.Application.DTOs
{
    public class CartDTO
    {
        public int CartId { get; set; }

        public List<CartItemDto> Items { get; set; } = [];

        public decimal TotalAmount { get; set; }

        public int TotalItems { get; set; }
    }
}