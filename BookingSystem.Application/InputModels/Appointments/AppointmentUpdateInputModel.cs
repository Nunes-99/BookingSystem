using BookingSystem.Core.Exceptions;
namespace BookingSystem.Application.InputModels.Appointments;
public class AppointmentUpdateInputModel
{
    public DateTime StartDateTime { get; set; }
    public int? ProfessionalId { get; set; }
    public string? Notes { get; set; }
    public void Validar() { if (StartDateTime < DateTime.UtcNow.AddMinutes(-5)) throw new DomainException("Data deve ser futura."); }
}
