namespace Fresh.Domain.Entities
{
    public class BrandCollection
    {
        public int BrandCollectionId { get; set; }

        public required string CollectionName { get; set; }

        public bool ShowInNavigation { get; set; } = false;

        public bool ShowOnBrandsPage { get; set; } = true;

        public ICollection<BrandCollectionBrand> Brands { get; set; } = [];
    }
}