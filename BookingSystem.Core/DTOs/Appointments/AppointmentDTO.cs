namespace BookingSystem.Core.DTOs.Appointments;

public class AppointmentDTO
{
    public int Id { get; set; }
    public int ClientId { get; set; }
    public string ClientName { get; set; } = string.Empty;
    public int ProfessionalId { get; set; }
    public string ProfessionalName { get; set; } = string.Empty;
    public string ProfessionalColor { get; set; } = string.Empty;
    public int ServiceId { get; set; }
    public string ServiceName { get; set; } = string.Empty;
    public int DurationMinutes { get; set; }
    public decimal Price { get; set; }
    public DateTime StartDateTime { get; set; }
    public DateTime EndDateTime { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public string? CancelReason { get; set; }
}
