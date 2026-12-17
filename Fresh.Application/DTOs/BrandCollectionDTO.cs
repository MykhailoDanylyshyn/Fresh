using System.ComponentModel.DataAnnotations;

namespace Fresh.Application.DTOs
{
    public class BrandCollectionDTO
    {
        public int BrandCollectionId { get; set; }

        [Required(ErrorMessage = "Будь ласка, введіть назву колекції.")]
        [StringLength(100, MinimumLength = 2,
            ErrorMessage = "Назва колекції повинна містити від 2 до 100 символів.")]
        [Display(Name = "Назва колекції")]
        public required string CollectionName { get; set; }

        public bool ShowInNavigation { get; set; }

        public bool ShowOnBrandsPage { get; set; }

        public ICollection<BrandDTO> Brands { get; set; } = [];
    }
}