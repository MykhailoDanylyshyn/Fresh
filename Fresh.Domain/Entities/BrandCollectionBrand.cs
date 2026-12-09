namespace Fresh.Domain.Entities
{
    public class BrandCollectionBrand
    {
        public int BrandId { get; set; }

        public Brand Brand { get; set; } = null!;

        public int BrandCollectionId { get; set; }

        public BrandCollection BrandCollection { get; set; } = null!;

    }
}