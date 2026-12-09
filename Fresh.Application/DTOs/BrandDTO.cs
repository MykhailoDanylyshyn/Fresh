using System.ComponentModel.DataAnnotations;


namespace Fresh.Application.DTOs
{
    public class BrandDTO
    {
        public int BrandId { get; set; }


        [Required(ErrorMessage = "Будь ласка, введіть Бренд")]
        [Display(Name = "Бренд")]
        public required string BrandName { get; set; }
        public string? ImageUrl { get; set; }
        public string? VideoUrl { get; set; }
    }
}
