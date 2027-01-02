using Fresh.Application.DTOs;
using Fresh.Application.Carts.DTOs;
using Fresh.Application.Interfaces;
using Fresh.Domain.Entities;
using Fresh.Infrastructure.EF;
using Microsoft.EntityFrameworkCore;

namespace Fresh.Infrastructure.Services
{
    public class CartService(IUnitOfWork unitOfWork, FreshContext db) : ICartService
    {
        // Отримання кошика користувача
        public async Task<CartDTO?> GetCart(int userId)
        {
            var cart = await db.Carts
                .AsNoTracking()
                .Include(c => c.Items)
                    .ThenInclude(i => i.ProductSize)
                        .ThenInclude(ps => ps!.Product)
                            .ThenInclude(p => p!.ProductImages)
                .Include(c => c.Items)
                    .ThenInclude(i => i.ProductSize)
                        .ThenInclude(ps => ps!.SizeOption)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null)
                return null;

            var items = cart.Items.Select(item => new CartItemDto
            {
                CartItemId = item.CartItemId,
                ProductSizeId = item.ProductSizeId,
                ProductName = item.ProductSize?.Product?.ProductName,
                SizeName = item.ProductSize?.SizeOption?.SizeName,
                ProductImageURL = item.ProductSize?.ProductSizeId != null
                    ? item.ProductSize.Product?.ProductImages
                        .FirstOrDefault()?.ProductImageURL
                    : null,
                UnitPrice = item.ProductSize?.Product?.Price ?? 0,
                Quantity = item.Quantity
            }).ToList();

            return new CartDTO
            {
                CartId = cart.CartId,
                Items = items,
                TotalAmount = items.Sum(i => i.UnitPrice * i.Quantity),
                TotalItems = items.Sum(i => i.Quantity)
            };
        }

        // Додавання товару до кошика
        public async Task AddToCart(int userId, int productSizeId, int quantity)
        {
            if (quantity <= 0)
                throw new ArgumentException("Кількість повинна бути більшою за нуль.");

            var productSize = await db.ProductSizes
                .Include(ps => ps.Product)
                .FirstOrDefaultAsync(ps => ps.ProductSizeId == productSizeId);

            if (productSize == null)
                throw new InvalidOperationException("Товар не знайдено.");

            var cart = await db.Carts
                .FirstOrDefaultAsync(c => c.UserId == userId);

            // Створюємо кошик, якщо його ще немає
            if (cart == null)
            {
                cart = new Cart
                {
                    UserId = userId
                };

                await unitOfWork.Carts.Create(cart);
                await unitOfWork.Save();
            }

            var cartItem = await db.CartItems
                .FirstOrDefaultAsync(i =>
                    i.CartId == cart.CartId &&
                    i.ProductSizeId == productSizeId);

            int newQuantity = quantity + (cartItem?.Quantity ?? 0);

            // Перевіряємо наявність товару на складі
            if (newQuantity > productSize.StockQuantity)
                throw new InvalidOperationException(
                    "Недостатня кількість товару на складі.");

            if (cartItem != null)
            {
                cartItem.Quantity = newQuantity;
                unitOfWork.CartItems.Update(cartItem);
            }
            else
            {
                cartItem = new CartItem
                {
                    CartId = cart.CartId,
                    ProductSizeId = productSizeId,
                    Quantity = quantity
                };

                await unitOfWork.CartItems.Create(cartItem);
            }

            await unitOfWork.Save();
        }

        // Зміна кількості товару в кошику
        public async Task UpdateCartItem(int userId, int cartItemId,int quantity)
        {
            if (quantity <= 0)
                throw new ArgumentException("Кількість повинна бути більшою за нуль.");

            var cartItem = await db.CartItems
                .Include(i => i.Cart)
                .Include(i => i.ProductSize)
                .FirstOrDefaultAsync(i =>
                    i.CartItemId == cartItemId &&
                    i.Cart!.UserId == userId);

            if (cartItem == null)
                throw new InvalidOperationException("Товар у кошику не знайдено.");

            if (quantity > cartItem.ProductSize!.StockQuantity)
                throw new InvalidOperationException(
                    "Недостатня кількість товару на складі.");

            cartItem.Quantity = quantity;

            await unitOfWork.Save();
        }

        // Видалення товару з кошика
        public async Task RemoveCartItem(int userId, int cartItemId)
        {
            var cartItem = await db.CartItems
                .Include(i => i.Cart)
                .FirstOrDefaultAsync(i =>
                    i.CartItemId == cartItemId &&
                    i.Cart!.UserId == userId);

            if (cartItem == null)
                throw new InvalidOperationException("Товар у кошику не знайдено.");

            await unitOfWork.CartItems.Delete(cartItemId);
            await unitOfWork.Save();
        }

        // Очищення кошика користувача
        public async Task ClearCart(int userId)
        {
            var cart = await db.Carts
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null)
                return;

            var items = await db.CartItems
                .Where(i => i.CartId == cart.CartId)
                .ToListAsync();

            db.CartItems.RemoveRange(items);

            await unitOfWork.Save();
        }

        // Об'єднання гостьового кошика з кошиком авторизованого користувача
        public async Task MergeCart(
            int userId,
            IEnumerable<CartItemRequestDto> items)
        {
            if (userId <= 0)
                throw new ArgumentException("Некоректний користувач.");

            if (items == null)
                throw new ArgumentNullException(nameof(items));

            var requestedItems = items.ToList();

            if (requestedItems.Count == 0)
                return;

            // Перевіряємо вхідні дані та об'єднуємо однакові товари
            var mergedItems = new Dictionary<int, int>();

            foreach (var item in requestedItems)
            {
                if (item.ProductSizeId <= 0 || item.Quantity <= 0)
                    throw new ArgumentException("Некоректні дані товару.");

                if (mergedItems.TryGetValue(item.ProductSizeId, out var currentQuantity))
                {
                    if (item.Quantity > int.MaxValue - currentQuantity)
                        throw new ArgumentException("Завелика кількість товару.");

                    mergedItems[item.ProductSizeId] = currentQuantity + item.Quantity;
                }
                else
                {
                    mergedItems[item.ProductSizeId] = item.Quantity;
                }
            }

            // Починаємо транзакцію для збереження цілісності кошика
            await using var transaction = await db.Database.BeginTransactionAsync();

            // Отримуємо розміри товарів із бази даних
            var productSizes = await db.ProductSizes
                .Where(ps => mergedItems.Keys.Contains(ps.ProductSizeId))
                .ToDictionaryAsync(ps => ps.ProductSizeId);

            if (productSizes.Count != mergedItems.Count)
                throw new InvalidOperationException("Один або декілька товарів не знайдено.");

            // Знаходимо кошик користувача
            var cart = await db.Carts
                .FirstOrDefaultAsync(c => c.UserId == userId);

            var cartItems = cart == null
                ? new List<CartItem>()
                : await db.CartItems
                    .Where(i => i.CartId == cart.CartId)
                    .ToListAsync();

            // Перевіряємо залишки всіх товарів до внесення змін
            foreach (var item in mergedItems)
            {
                var productSize = productSizes[item.Key];

                var existingItem = cartItems
                    .FirstOrDefault(i => i.ProductSizeId == item.Key);

                var existingQuantity = existingItem?.Quantity ?? 0;

                if (existingQuantity > productSize.StockQuantity ||
                    item.Value > productSize.StockQuantity - existingQuantity)
                {
                    throw new InvalidOperationException(
                        "Недостатня кількість товару на складі.");
                }
            }

            // Створюємо кошик, якщо його ще немає
            if (cart == null)
            {
                cart = new Cart
                {
                    UserId = userId
                };

                await unitOfWork.Carts.Create(cart);
                await unitOfWork.Save();
            }

            // Додаємо товари або збільшуємо їх кількість
            foreach (var item in mergedItems)
            {
                var existingItem = cartItems
                    .FirstOrDefault(i => i.ProductSizeId == item.Key);

                if (existingItem != null)
                {
                    existingItem.Quantity += item.Value;
                }
                else
                {
                    await unitOfWork.CartItems.Create(new CartItem
                    {
                        CartId = cart.CartId,
                        ProductSizeId = item.Key,
                        Quantity = item.Value
                    });
                }
            }

            await unitOfWork.Save();

            // Підтверджуємо транзакцію
            await transaction.CommitAsync();
        }
    }
}
