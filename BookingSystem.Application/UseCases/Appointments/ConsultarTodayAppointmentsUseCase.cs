using BookingSystem.Application.Interfaces.UseCases.Appointments;
using BookingSystem.Application.ViewModels.Appointments;
using BookingSystem.Core.Interfaces.Database.Operations.Appointments;

namespace BookingSystem.Application.UseCases.Appointments;
public class ConsultarTodayAppointmentsUseCase : IConsultarTodayAppointmentsUseCase
{
    private readonly IAppointmentOperation _op;
    public ConsultarTodayAppointmentsUseCase(IAppointmentOperation op) { _op = op; }
    public async Task<List<AppointmentViewModel>> Execute()
    {
        var items = await _op.GetToday();
        return items.Select(a => new AppointmentViewModel { Id=a.Id, ClientId=a.ClientId, ClientName=a.ClientName,
            ProfessionalId=a.ProfessionalId, ProfessionalName=a.ProfessionalName, ProfessionalColor=a.ProfessionalColor,
            ServiceId=a.ServiceId, ServiceName=a.ServiceName, DurationMinutes=a.DurationMinutes, Price=a.Price,
            StartDateTime=a.StartDateTime, EndDateTime=a.EndDateTime, Status=a.Status, Notes=a.Notes }).ToList();
    }
}
