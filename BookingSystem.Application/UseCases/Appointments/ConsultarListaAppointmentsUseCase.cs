using BookingSystem.Application.Interfaces.UseCases.Appointments;
using BookingSystem.Application.ViewModels.Appointments;
using BookingSystem.Core.Enums;
using BookingSystem.Core.Interfaces.Database.Operations.Appointments;

namespace BookingSystem.Application.UseCases.Appointments;
public class ConsultarListaAppointmentsUseCase : IConsultarListaAppointmentsUseCase
{
    private readonly IAppointmentOperation _op;
    public ConsultarListaAppointmentsUseCase(IAppointmentOperation op) { _op = op; }
    public async Task<List<AppointmentViewModel>> Execute(DateTime? date, int? professionalId, AppointmentStatus? status)
    {
        var items = await _op.GetAll(date, professionalId, status);
        return items.Select(a => new AppointmentViewModel { Id=a.Id, ClientId=a.ClientId, ClientName=a.ClientName,
            ProfessionalId=a.ProfessionalId, ProfessionalName=a.ProfessionalName, ProfessionalColor=a.ProfessionalColor,
            ServiceId=a.ServiceId, ServiceName=a.ServiceName, DurationMinutes=a.DurationMinutes, Price=a.Price,
            StartDateTime=a.StartDateTime, EndDateTime=a.EndDateTime, Status=a.Status, Notes=a.Notes, CancelReason=a.CancelReason }).ToList();
    }
}
