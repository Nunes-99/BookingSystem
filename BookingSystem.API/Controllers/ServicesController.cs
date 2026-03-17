using Microsoft.AspNetCore.Mvc;
using BookingSystem.Application.InputModels.Services;
using BookingSystem.Application.Interfaces.UseCases.Services;

namespace BookingSystem.API.Controllers;
[ApiController, Route("api/[controller]")]
public class ServicesController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll([FromServices] IConsultarListaServicesUseCase useCase) => Ok(await useCase.Execute());

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ServiceInputModel im, [FromServices] ICadastrarServiceUseCase useCase) => Created("", await useCase.Execute(im));

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] ServiceInputModel im, [FromServices] IAtualizarServiceUseCase useCase)
    { await useCase.Execute(id, im); return NoContent(); }
}
