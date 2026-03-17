using BookingSystem.Core.Exceptions;
namespace BookingSystem.Application.InputModels.Appointments;
public class AppointmentInputModel
{
    public int ClientId { get; set; }
    public int ProfessionalId { get; set; }
    public int ServiceId { get; set; }
    public DateTime StartDateTime { get; set; }
    public string? Notes { get; set; }
    public void Validar() { if (StartDateTime < DateTime.UtcNow.AddMinutes(-5)) throw new DomainException("Data deve ser futura."); }
}
