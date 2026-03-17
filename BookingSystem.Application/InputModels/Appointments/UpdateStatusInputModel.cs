using BookingSystem.Core.Enums;
using BookingSystem.Core.Exceptions;
namespace BookingSystem.Application.InputModels.Appointments;
public class UpdateStatusInputModel
{
    public AppointmentStatus Status { get; set; }
    public string? CancelReason { get; set; }
    public void Validar() { if (!Enum.IsDefined(typeof(AppointmentStatus), Status)) throw new DomainException("Status inválido."); }
}
