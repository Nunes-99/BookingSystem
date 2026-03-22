using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using BookingSystem.Application.InputModels.Clients;
using BookingSystem.Application.Interfaces.UseCases.Appointments;
using BookingSystem.Application.Interfaces.UseCases.Clients;

namespace BookingSystem.API.Controllers;
[Authorize]
[ApiController, Route("api/[controller]")]
public class ClientsController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? search, [FromQuery] int page = 1, [FromQuery] int pageSize = 10,
        [FromServices] IConsultarListaClientsUseCase useCase = null!) => Ok(await useCase.Execute(search, page, pageSize));

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id, [FromServices] IConsultarClientUseCase useCase) => Ok(await useCase.Execute(id));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ClientInputModel im, [FromServices] ICadastrarClientUseCase useCase) => Created("", await useCase.Execute(im));

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] ClientInputModel im, [FromServices] IAtualizarClientUseCase useCase)
    { await useCase.Execute(id, im); return NoContent(); }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id, [FromServices] IExcluirClientUseCase useCase)
    { await useCase.Execute(id); return NoContent(); }

    [HttpGet("{id}/appointments")]
    public async Task<IActionResult> GetAppointments(int id, [FromServices] IConsultarAppointmentsByClientUseCase useCase) => Ok(await useCase.Execute(id));
}
