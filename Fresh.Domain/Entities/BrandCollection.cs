namespace Fresh.Domain.Entities
{
    public class BrandCollection
    {
        public int BrandCollectionId { get; set; }

        public required string CollectionName { get; set; }

        public ICollection<BrandCollectionBrand> Brands { get; set; } = [];
    }
}