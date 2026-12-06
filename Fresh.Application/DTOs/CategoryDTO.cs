using System.ComponentModel.DataAnnotations;


namespace Fresh.Application.DTOs
{
    public class CategoryDTO
    {
        public int CategoryId { get; set; }


        [Required(ErrorMessage = "Будь ласка, введіть Категорію")]
        [Display(Name = "Категорія")]
        public required string CategoryName { get; set; }
    }
}
