using BookingSystem.Application.Interfaces.UseCases.Clients;
using BookingSystem.Application.ViewModels.Appointments;
using BookingSystem.Application.ViewModels.Clients;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database.Operations.Clients;

namespace BookingSystem.Application.UseCases.Clients;
public class ConsultarClientUseCase : IConsultarClientUseCase
{
    private readonly IClientOperation _op;
    public ConsultarClientUseCase(IClientOperation op) { _op = op; }
    public async Task<ClientDetailViewModel> Execute(int id)
    {
        var c = await _op.GetById(id) ?? throw new NotFoundException("Cliente não encontrado.");
        return new ClientDetailViewModel { Id=c.Id, Name=c.Name, Email=c.Email, Phone=c.Phone, IsActive=c.IsActive,
            Appointments = c.Appointments.Select(a => new AppointmentViewModel { Id=a.Id, StartDateTime=a.StartDateTime, ServiceName=a.ServiceName, ProfessionalName=a.ProfessionalName, Status=a.Status }).ToList() };
    }
}
