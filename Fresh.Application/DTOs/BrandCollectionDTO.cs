using System.ComponentModel.DataAnnotations;

namespace Fresh.Application.DTOs
{
    public class BrandCollectionDTO
    {
        public int BrandCollectionId { get; set; }

        [Required(ErrorMessage = "Будь ласка, введіть назву колекції")]
        [Display(Name = "Назва колекції")]
        public required string CollectionName { get; set; }

        public ICollection<BrandDTO> Brands { get; set; } = [];
    }
}