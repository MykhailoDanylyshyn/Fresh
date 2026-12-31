using Fresh.Application.DTOs;
using Fresh.Application.Carts.DTOs;

namespace Fresh.Application.Interfaces
{
    public interface ICartService
    {
        Task<CartDTO?> GetCart(int userId);

        Task AddToCart(int userId, int productSizeId, int quantity);

        Task UpdateCartItem(int userId, int cartItemId, int quantity);

        Task RemoveCartItem(int userId, int cartItemId);

        Task ClearCart(int userId);

        // Об'єднання гостьового кошика з кошиком користувача
        Task MergeCart(int userId, IEnumerable<CartItemRequestDto> items);
    }
}