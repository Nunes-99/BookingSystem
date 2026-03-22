using BookingSystem.Application.Interfaces.UseCases.Services;
using BookingSystem.Application.ViewModels.Services;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database.Operations.Services;

namespace BookingSystem.Application.UseCases.Services;
public class ConsultarServiceUseCase : IConsultarServiceUseCase
{
    private readonly IServiceOperation _op;
    public ConsultarServiceUseCase(IServiceOperation op) { _op = op; }
    public async Task<ServiceViewModel> Execute(int id)
    {
        var s = await _op.GetById(id) ?? throw new NotFoundException("Serviço não encontrado.");
        return new ServiceViewModel { Id=s.Id, Name=s.Name, DurationMinutes=s.DurationMinutes, Price=s.Price, IsActive=s.IsActive };
    }
}
