using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Fresh.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Fresh.WebApi.Controllers;

[ApiController, Authorize, Route("api/wishlist")]
public sealed class WishlistController(IWishlistService wishlist) : ControllerBase
{
    private bool TryUser(out int id) =>
        int.TryParse(User.FindFirstValue(JwtRegisteredClaimNames.Sub), out id) && id > 0;

    [HttpGet]
    public async Task<ActionResult<List<SavedProduct>>> List(CancellationToken ct)
    {
        if (!TryUser(out var id)) return Unauthorized();
        return await wishlist.ListAsync(id, ct);
    }

    [HttpPost("{productId:int:min(1)}")]
    public async Task<IActionResult> Add(int productId, CancellationToken ct)
    {
        if (!TryUser(out var id)) return Unauthorized();
        return await wishlist.AddAsync(id, productId, ct) ? NoContent() : NotFound();
    }

    [HttpDelete("{productId:int:min(1)}")]
    public async Task<IActionResult> Remove(int productId, CancellationToken ct)
    {
        if (!TryUser(out var id)) return Unauthorized();
        await wishlist.RemoveAsync(id, productId, ct);
        return NoContent();
    }
}
