using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using BookingSystem.Application.InputModels.Auth;
using BookingSystem.Application.Interfaces.UseCases.Auth;

namespace BookingSystem.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<IActionResult> Login(
        [FromBody] LoginInputModel inputModel,
        [FromServices] ILoginUseCase useCase)
        => Ok(await useCase.Execute(inputModel));

    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<IActionResult> Register(
        [FromBody] RegisterInputModel inputModel,
        [FromServices] IRegisterUseCase useCase)
        => Ok(await useCase.Execute(inputModel));

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh(
        [FromBody] RefreshTokenInputModel inputModel,
        [FromServices] IRefreshTokenUseCase useCase)
        => Ok(await useCase.Execute(inputModel));

    [HttpPost("logout")]
    public async Task<IActionResult> Logout(
        [FromBody] RefreshTokenInputModel inputModel,
        [FromServices] ILogoutUseCase useCase)
    {
        await useCase.Execute(inputModel);
        return NoContent();
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> GetMe(
        [FromServices] IGetMeUseCase useCase)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        return Ok(await useCase.Execute(userId));
    }
}
