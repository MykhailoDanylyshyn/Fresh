using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using System.IO;
using ValidationException = Fresh.Application.Exceptions.ValidationException;

namespace Fresh.WebApi.Controllers
{
    [Route("api/[controller]")]
    [Route("api/brands")]
    [ApiController]
    public class BrandController(
    IService<BrandDTO> brandService,
    IWebHostEnvironment environment) : ControllerBase
    {
        // GET: api/brands
        [HttpGet]
        public async Task<ActionResult<IEnumerable<BrandDTO>>> GetBrands()
        {
            var brands = await brandService.GetAll();
            return Ok(brands);
        }

        // GET: api/brands/5
        [HttpGet("{id}")]
        public async Task<ActionResult<BrandDTO>> GetBrand(int id)
        {
            try
            {
                var brand = await brandService.Get(id);
                return Ok(brand);
            }
            catch (ValidationException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // POST: api/brands
        [HttpPost]
        public async Task<ActionResult> CreateBrand([FromBody] BrandDTO brandDto)
        {
            await brandService.Create(brandDto);
            return CreatedAtAction(nameof(GetBrand), new { id = brandDto.BrandId }, brandDto);
        }

        // PUT: api/brands/5
        [HttpPut("{id}")]
        public async Task<ActionResult> UpdateBrand(int id, [FromBody] BrandDTO brandDto)
        {
            if (id != brandDto.BrandId)
            {
                return BadRequest(new { message = "ID у маршруті не співпадає з ID у тілі запиту." });
            }

            await brandService.Update(brandDto);
            return NoContent();
        }

        // DELETE: api/brands/5
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteBrand(int id)
        {
            try
            {
                await brandService.Delete(id);
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
            catch (ValidationException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // Завантаження зображення бренду
        [HttpPost("upload-image")]
        public async Task<IActionResult> UploadBrandImage(IFormFile? imageFile)
        {
            if (imageFile == null || imageFile.Length == 0)
                return BadRequest("Фото не обрано");

            // Перевірка розміру файлу (максимум 5 МБ)
            if (imageFile.Length > 5 * 1024 * 1024)
                return BadRequest("Розмір зображення не повинен перевищувати 5 МБ");

            // Перевірка допустимого формату файлу
            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp" };
            var extension = Path.GetExtension(imageFile.FileName).ToLowerInvariant();

            if (!allowedExtensions.Contains(extension))
                return BadRequest("Недопустимий формат зображення");

            // Створення папки для зображень брендів
            var imageFolder = Path.Combine(
            environment.WebRootPath, "uploads", "brands", "images");

            Directory.CreateDirectory(imageFolder);

            // Генерація унікального імені файлу
            var fileName = $"{Guid.NewGuid()}{extension}";
            var absolutePath = Path.Combine(imageFolder, fileName);
            var relativePath = $"/uploads/brands/images/{fileName}";

            // Збереження зображення на сервері
            await using (var fileStream = new FileStream(
                absolutePath, FileMode.Create))
            {
                await imageFile.CopyToAsync(fileStream);
            }

            return Ok(new { imageUrl = relativePath });
        }

        // Завантаження відео бренду
        [HttpPost("upload-video")]
        public async Task<IActionResult> UploadBrandVideo(IFormFile? videoFile)
        {
            if (videoFile == null || videoFile.Length == 0)
                return BadRequest("Відео не обрано");

            // Перевірка розміру файлу (максимум 100 МБ)
            if (videoFile.Length > 100 * 1024 * 1024)
                return BadRequest("Розмір відео не повинен перевищувати 100 МБ");

            // Перевірка допустимого формату файлу
            var allowedExtensions = new[] { ".mp4", ".webm" };
            var extension = Path.GetExtension(videoFile.FileName).ToLowerInvariant();

            if (!allowedExtensions.Contains(extension))
                return BadRequest("Недопустимий формат відео");

            // Створення папки для відео брендів
            var videoFolder = Path.Combine(
                environment.WebRootPath, "uploads", "brands", "videos");

            Directory.CreateDirectory(videoFolder);

            // Генерація унікального імені файлу
            var fileName = $"{Guid.NewGuid()}{extension}";
            var absolutePath = Path.Combine(videoFolder, fileName);
            var relativePath = $"/uploads/brands/videos/{fileName}";

            // Збереження відео на сервері
            await using (var fileStream = new FileStream(
                absolutePath, FileMode.Create))
            {
                await videoFile.CopyToAsync(fileStream);
            }

            return Ok(new { videoUrl = relativePath });
        }
    }
}
