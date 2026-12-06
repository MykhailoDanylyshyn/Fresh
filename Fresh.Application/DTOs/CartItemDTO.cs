namespace Fresh.Application.Carts.DTOs
{
    public class CartItemDto
    {
        public int CartItemId { get; set; }

        public int ProductSizeId { get; set; }

        public string? ProductName { get; set; }

        public string? SizeName { get; set; }

        public string? ProductImageURL { get; set; }

        public decimal UnitPrice { get; set; }

        public int Quantity { get; set; }
    }
}