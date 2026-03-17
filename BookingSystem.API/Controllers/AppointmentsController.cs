using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using BookingSystem.API.Hubs;
using BookingSystem.Application.InputModels.Appointments;
using BookingSystem.Application.Interfaces.UseCases.Appointments;
using BookingSystem.Core.Enums;

namespace BookingSystem.API.Controllers;
[ApiController, Route("api/[controller]")]
public class AppointmentsController : ControllerBase
{
    private readonly IHubContext<AppointmentHub> _hub;
    public AppointmentsController(IHubContext<AppointmentHub> hub) { _hub = hub; }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] DateTime? date, [FromQuery] int? profId, [FromQuery] AppointmentStatus? status,
        [FromServices] IConsultarListaAppointmentsUseCase useCase) => Ok(await useCase.Execute(date, profId, status));

    [HttpGet("today")]
    public async Task<IActionResult> GetToday([FromServices] IConsultarTodayAppointmentsUseCase useCase) => Ok(await useCase.Execute());

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] AppointmentInputModel inputModel, [FromServices] ICadastrarAppointmentUseCase useCase)
    {
        var result = await useCase.Execute(inputModel);
        await _hub.Clients.Group($"date-{result.StartDateTime:yyyy-MM-dd}").SendAsync("AppointmentUpdated", result);
        return Created("", result);
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateStatusInputModel inputModel, [FromServices] IAtualizarStatusAppointmentUseCase useCase)
    {
        var result = await useCase.Execute(id, inputModel);
        await _hub.Clients.Group($"date-{result.StartDateTime:yyyy-MM-dd}").SendAsync("AppointmentUpdated", result);
        return Ok(result);
    }
}
