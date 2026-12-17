using Fresh.Application.DTOs;
using Fresh.Application.Interfaces;
using Fresh.Application.UseCases;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Fresh.WebApi.Controllers;

[ApiController]
[Route("api/products")]
[Authorize(Roles = "Admin")]
public sealed class ProductManagementController(
    IProductManagementService service, IProductImageStorage storage, GetProductByIdUseCase details) : ControllerBase
{
    [HttpGet("~/api/colors"), AllowAnonymous]
    public Task<List<ColorOptionDto>> Colors() => service.Colors();

    [HttpGet("~/api/sizes"), AllowAnonymous]
    public async Task<IActionResult> Sizes([FromQuery] int categoryId) =>
        categoryId > 0 ? Ok(await service.Sizes(categoryId)) : BadRequest(new { message = "Вкажіть categoryId." });

    [HttpPost]
    public Task<IActionResult> Create(ProductWriteDto input) => Execute(async () =>
    {
        var id = await service.Save(null, input);
        return Created($"/api/products/{id}", new { productId = id });
    });

    [HttpPut("{id:int:min(1)}")]
    public Task<IActionResult> Update(int id, ProductWriteDto input) => Execute(async () =>
    {
        await service.Save(id, input);
        return NoContent();
    });

    [HttpDelete("{id:int:min(1)}")]
    public Task<IActionResult> Delete(int id) => Execute(async () =>
    {
        await service.Delete(id);
        return NoContent();
    });

    [HttpPost("{id:int:min(1)}/images")]
    [RequestSizeLimit(27_000_000)]
    [Consumes("multipart/form-data")]
    public Task<IActionResult> Upload(int id, [FromForm] List<IFormFile> files) => Execute(async () =>
    {
        if (files.Count is < 1 or > 5 || files.Any(f => f.Length is <= 0 or > 5242880))
            return BadRequest(new { message = "Виберіть від 1 до 5 фото, до 5 МіБ кожне." });
        if (await details.ExecuteAsync(id, HttpContext.RequestAborted) is null)
            return NotFound(new { message = "Товар не знайдено." });
        var urls = new List<string>();
        try
        {
            foreach (var file in files)
            {
                await using var stream = file.OpenReadStream();
                urls.Add(await storage.Save(id, stream, Path.GetExtension(file.FileName)));
            }
            return Ok(await service.AddImages(id, urls));
        }
        catch
        {
            foreach (var url in urls) storage.Remove(url);
            throw;
        }
    });

    [HttpDelete("{id:int:min(1)}/images/{imageId:int}")]
    public Task<IActionResult> DeleteImage(int id, int imageId) => Execute(async () =>
    {
        await service.DeleteImage(id, imageId);
        return NoContent();
    });

    private async Task<IActionResult> Execute(Func<Task<IActionResult>> action)
    {
        try { return await action(); }
        catch (KeyNotFoundException e) { return NotFound(new { message = e.Message }); }
        catch (ArgumentException e) { return BadRequest(new { message = e.Message }); }
        catch (ProductConflictException e) { return Conflict(new { message = e.Message }); }
        catch (DbUpdateException e) when (e.InnerException is Microsoft.Data.SqlClient.SqlException { Number: 2601 or 2627 or 547 } || e is DbUpdateConcurrencyException)
        {
            return Conflict(new { message = "Конфлікт даних. Оновіть сторінку та перевірте артикул і залежності." });
        }
    }
}
