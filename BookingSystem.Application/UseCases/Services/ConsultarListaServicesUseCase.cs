using BookingSystem.Application.Interfaces.UseCases.Services;
using BookingSystem.Application.ViewModels.Services;
using BookingSystem.Core.Interfaces.Database.Operations.Services;

namespace BookingSystem.Application.UseCases.Services;
public class ConsultarListaServicesUseCase : IConsultarListaServicesUseCase
{
    private readonly IServiceOperation _op;
    public ConsultarListaServicesUseCase(IServiceOperation op) { _op = op; }
    public async Task<List<ServiceViewModel>> Execute()
    {
        var services = await _op.GetAll();
        return services.Select(s => new ServiceViewModel { Id=s.Id, Name=s.Name, DurationMinutes=s.DurationMinutes, Price=s.Price, IsActive=s.IsActive }).ToList();
    }
}
