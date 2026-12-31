namespace Fresh.Application.Carts.DTOs
{
    public record CartItemRequestDto(
        int ProductSizeId,
        int Quantity
    );
}