using System.ComponentModel.DataAnnotations;

namespace Fresh.Application.DTOs
{
    public class BrandDTO
    {
        public int BrandId { get; set; }

        [Required(ErrorMessage = "Будь ласка, введіть назву бренду.")]
        [StringLength(100, MinimumLength = 2,
            ErrorMessage = "Назва бренду повинна містити від 2 до 100 символів.")]
        [Display(Name = "Бренд")]
        public required string BrandName { get; set; }

        [Url(ErrorMessage = "Введіть коректне посилання на зображення.")]
        public string? ImageUrl { get; set; }

        [Url(ErrorMessage = "Введіть коректне посилання на відео.")]
        public string? VideoUrl { get; set; }


    }
}