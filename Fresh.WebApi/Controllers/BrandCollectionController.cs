using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Fresh.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BrandCollectionController(
    IBrandCollectionService collectionService) : ControllerBase
{
    // Отримання всіх колекцій брендів
    [HttpGet]
    public async Task<ActionResult<IEnumerable<BrandCollectionDTO>>> GetAll()
    {
        var collections = await collectionService.GetAll();
        return Ok(collections);
    }

    // Отримання колекції за ідентифікатором
    [HttpGet("{id}")]
    public async Task<ActionResult<BrandCollectionDTO>> Get(int id)
    {
        var collection = await collectionService.Get(id);
        return Ok(collection);
    }

    // Створення нової колекції
    [HttpPost]
    public async Task<IActionResult> Create(BrandCollectionDTO collectionDto)
    {
        await collectionService.Create(collectionDto);
        return CreatedAtAction(
            nameof(Get),
            new { id = collectionDto.BrandCollectionId },
            collectionDto);
    }

    // Оновлення колекції
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        int id,
        BrandCollectionDTO collectionDto)
    {
        if (id != collectionDto.BrandCollectionId)
            return BadRequest("Ідентифікатори не збігаються.");

        await collectionService.Update(collectionDto);
        return NoContent();
    }

    // Видалення колекції
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        await collectionService.Delete(id);
        return NoContent();
    }

    // Додавання бренду до колекції
    [HttpPost("{collectionId}/brands/{brandId}")]
    public async Task<IActionResult> AddBrand(int collectionId, int brandId)
    {
        await collectionService.AddBrand(collectionId, brandId);
        return NoContent();
    }

    // Видалення бренду з колекції
    [HttpDelete("{collectionId}/brands/{brandId}")]
    public async Task<IActionResult> RemoveBrand(int collectionId, int brandId)
    {
        await collectionService.RemoveBrand(collectionId, brandId);
        return NoContent();
    }
}