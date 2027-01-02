using Fresh.Application.DTOs;
using Fresh.Application.UseCases;
using Microsoft.AspNetCore.Mvc;

namespace Fresh.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class ProductsController(GetProductByIdUseCase getProductByIdUseCase) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProductDetailsDto>> GetById(
        int id,
        CancellationToken cancellationToken)
    {
        try
        {
            var product = await getProductByIdUseCase.ExecuteAsync(id, cancellationToken);
            return product is null ? NotFound() : Ok(product);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            return StatusCode(StatusCodes.Status499ClientClosedRequest);
        }
    }
}