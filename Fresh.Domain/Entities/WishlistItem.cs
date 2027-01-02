namespace Fresh.Domain.Entities;

public sealed class WishlistItem
{
    public int UserId { get; set; }
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
    public DateTime AddedAtUtc { get; set; } = DateTime.UtcNow;
}
