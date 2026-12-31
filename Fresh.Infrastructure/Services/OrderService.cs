using System.Data;
using Fresh.Application.Interfaces;
using Fresh.Application.Orders.DTOs;
using Fresh.Domain.Entities;
using Fresh.Domain.Enums;
using Fresh.Infrastructure.EF;
using Microsoft.EntityFrameworkCore;

namespace Fresh.Infrastructure.Services;

public class OrderService(FreshContext db) : IOrderService
{
    public async Task<OrderDTO> CreateOrder(
        int userId,
        CreateOrderRequestDto request)
    {
        if (userId <= 0)
            throw new ArgumentException("Некоректний користувач.");

        if (request == null)
            throw new ArgumentNullException(nameof(request));

        if (!Enum.IsDefined(typeof(PaymentMethod), request.PaymentMethod))
            throw new ArgumentException("Некоректний спосіб оплати.");

        await using var transaction =
            await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);

        // Отримуємо користувача
        var user = await db.Users
            .FirstOrDefaultAsync(u => u.UserId == userId);

        if (user == null)
            throw new InvalidOperationException("Користувача не знайдено.");

        // Отримуємо кошик разом із товарами та їхніми розмірами
        var cart = await db.Carts
            .Include(c => c.Items)
                .ThenInclude(i => i.ProductSize)
                    .ThenInclude(ps => ps!.Product)
            .FirstOrDefaultAsync(c => c.UserId == userId);

        if (cart == null || !cart.Items.Any())
            throw new InvalidOperationException("Кошик порожній.");

        // Перевіряємо товари та їхню наявність на складі
        decimal totalAmount = 0;

        foreach (var item in cart.Items)
        {
            var productSize = item.ProductSize;

            if (productSize == null || productSize.Product == null)
                throw new InvalidOperationException("Товар не знайдено.");

            if (item.Quantity <= 0)
                throw new InvalidOperationException(
                    "Некоректна кількість товару.");

            if (productSize.StockQuantity < item.Quantity)
                throw new InvalidOperationException(
                    $"Недостатня кількість товару: {productSize.Product.ProductName}.");

            if (productSize.Product.Price < 0)
                throw new InvalidOperationException("Некоректна ціна товару.");

            totalAmount += productSize.Product.Price * item.Quantity;
        }

        // Створюємо замовлення
        var now = DateTime.UtcNow;

        var order = new Order
        {
            OrderNumber = $"FR-{Guid.NewGuid():N}".ToUpperInvariant()[..15],
            UserId = userId,
            OrderStatus = OrderStatus.Pending,
            TotalAmount = totalAmount,
            CreatedAt = now,
            UpdatedAt = now
        };

        db.Orders.Add(order);

        // Створюємо позиції замовлення та зменшуємо залишки товарів
        foreach (var item in cart.Items)
        {
            var productSize = item.ProductSize!;

            var orderItem = new OrderItem
            {
                Order = order,
                ProductSizeId = item.ProductSizeId,
                Quantity = item.Quantity,
                UnitPrice = productSize.Product!.Price
            };

            db.OrderItems.Add(orderItem);

            productSize.StockQuantity -= item.Quantity;
        }

        // Створюємо платіж
        var payment = new Payment
        {
            Order = order,
            PaymentMethod = request.PaymentMethod,
            PaymentStatus = PaymentStatus.Pending,
            Amount = totalAmount,
            CreatedAt = now
        };

        db.Payments.Add(payment);

        // Очищаємо кошик після створення замовлення
        db.CartItems.RemoveRange(cart.Items);

        // Зберігаємо всі зміни в межах транзакції
        await db.SaveChangesAsync();
        await transaction.CommitAsync();

        // Повертаємо інформацію про створене замовлення
        return new OrderDTO
        {
            OrderId = order.OrderId,
            OrderNumber = order.OrderNumber,
            OrderStatus = order.OrderStatus,
            TotalAmount = order.TotalAmount,
            PaymentMethod = payment.PaymentMethod,
            PaymentStatus = payment.PaymentStatus,
            CreatedAt = order.CreatedAt
        };
    }

    // Отримання списку замовлень користувача
    public async Task<IEnumerable<OrderDTO>> GetOrders(int userId)
    {
        if (userId <= 0)
            throw new ArgumentException("Некоректний користувач.");

        var orders = await db.Orders
            .AsNoTracking()
            .Where(o => o.UserId == userId)
            .Include(o => o.Payments)
            .OrderByDescending(o => o.CreatedAt)
            .ToListAsync();

        return orders.Select(order =>
        {
            var payment = order.Payments.FirstOrDefault();

            return new OrderDTO
            {
                OrderId = order.OrderId,
                OrderNumber = order.OrderNumber,
                OrderStatus = order.OrderStatus,
                TotalAmount = order.TotalAmount,
                PaymentMethod = payment?.PaymentMethod ?? PaymentMethod.Cash,
                PaymentStatus = payment?.PaymentStatus ?? PaymentStatus.Pending,
                CreatedAt = order.CreatedAt
            };
        });
    }
}
