using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using BookingSystem.Application.Interfaces.UseCases.Dashboard;

namespace BookingSystem.API.Controllers;
[Authorize]
[ApiController, Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    [HttpGet("stats")]
    public async Task<IActionResult> GetStats([FromServices] IConsultarDashboardUseCase useCase) => Ok(await useCase.Execute());
}
