using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;
using ValidationException = Fresh.Application.Exceptions.ValidationException;

namespace Fresh.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BrandController(IService<BrandDTO> brandService) : ControllerBase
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
    }
}
