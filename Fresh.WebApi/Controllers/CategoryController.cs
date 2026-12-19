using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;
using ValidationException = Fresh.Application.Exceptions.ValidationException;

namespace Fresh.WebApi.Controllers
{
    [Route("api/[controller]")]
    [Route("api/categories")]
    [ApiController]
    public class CategoryController(IService<CategoryDTO> categoryService) : ControllerBase
    {
        // GET: api/categories
        [HttpGet]
        public async Task<ActionResult<IEnumerable<CategoryDTO>>> GetCategories()
        {
            var categories = await categoryService.GetAll();
            return Ok(categories);
        }

        // GET: api/categories/5
        [HttpGet("{id}")]
        public async Task<ActionResult<CategoryDTO>> GetCategory(int id)
        {
            try
            {
                var category = await categoryService.Get(id);
                return Ok(category);
            }
            catch (ValidationException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // POST: api/categories
        [HttpPost]
        public async Task<ActionResult> CreateCategory([FromBody] CategoryDTO categoryDto)
        {
            await categoryService.Create(categoryDto);
            return CreatedAtAction(nameof(GetCategory), new { id = categoryDto.CategoryId }, categoryDto);
        }

        // PUT: api/categories/5
        [HttpPut("{id}")]
        public async Task<ActionResult> UpdateCategory(int id, [FromBody] CategoryDTO categoryDto)
        {
            if (id != categoryDto.CategoryId)
            {
                return BadRequest(new { message = "ID у маршруті не співпадає з ID у тілі запиту." });
            }

            try
            {
                await categoryService.Update(categoryDto);
                return NoContent();
            }
            catch (ValidationException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }


        // DELETE: api/categories/5
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteCategory(int id)
        {
            try
            {
                await categoryService.Delete(id);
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
    }
}
