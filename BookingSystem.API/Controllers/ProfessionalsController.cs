using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using BookingSystem.Application.InputModels.Professionals;
using BookingSystem.Application.Interfaces.UseCases.Professionals;

namespace BookingSystem.API.Controllers;
[Authorize]
[ApiController, Route("api/[controller]")]
public class ProfessionalsController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromServices] IConsultarListaProfessionalsUseCase useCase) => Ok(await useCase.Execute());

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id, [FromServices] IConsultarProfessionalUseCase useCase) => Ok(await useCase.Execute(id));

    [HttpGet("{id}/available-slots")]
    public async Task<IActionResult> GetSlots(int id, [FromQuery] DateOnly date, [FromQuery] int serviceId,
        [FromServices] IConsultarAvailableSlotsUseCase useCase) => Ok(await useCase.Execute(id, date, serviceId));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ProfessionalInputModel im, [FromServices] ICadastrarProfessionalUseCase useCase) => Created("", await useCase.Execute(im));

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] ProfessionalInputModel im, [FromServices] IAtualizarProfessionalUseCase useCase)
    { await useCase.Execute(id, im); return NoContent(); }

    [HttpPut("{id}/schedule")]
    public async Task<IActionResult> UpdateSchedule(int id, [FromBody] ScheduleInputModel im, [FromServices] IAtualizarScheduleUseCase useCase)
    { await useCase.Execute(id, im); return NoContent(); }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id, [FromServices] IExcluirProfessionalUseCase useCase)
    { await useCase.Execute(id); return NoContent(); }
}
