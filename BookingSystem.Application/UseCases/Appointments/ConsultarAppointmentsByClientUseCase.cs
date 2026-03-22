using BookingSystem.Application.Interfaces.UseCases.Appointments;
using BookingSystem.Application.ViewModels.Appointments;
using BookingSystem.Core.Interfaces.Database.Operations.Appointments;

namespace BookingSystem.Application.UseCases.Appointments;
public class ConsultarAppointmentsByClientUseCase : IConsultarAppointmentsByClientUseCase
{
    private readonly IAppointmentOperation _op;
    public ConsultarAppointmentsByClientUseCase(IAppointmentOperation op) { _op = op; }
    public async Task<List<AppointmentViewModel>> Execute(int clientId)
    {
        var appointments = await _op.GetByClientId(clientId);
        return appointments.Select(a => new AppointmentViewModel { Id=a.Id, ClientId=a.ClientId, ClientName=a.ClientName,
            ProfessionalId=a.ProfessionalId, ProfessionalName=a.ProfessionalName, ProfessionalColor=a.ProfessionalColor,
            ServiceId=a.ServiceId, ServiceName=a.ServiceName, DurationMinutes=a.DurationMinutes, Price=a.Price,
            StartDateTime=a.StartDateTime, EndDateTime=a.EndDateTime, Status=a.Status, Notes=a.Notes, CancelReason=a.CancelReason }).ToList();
    }
}
