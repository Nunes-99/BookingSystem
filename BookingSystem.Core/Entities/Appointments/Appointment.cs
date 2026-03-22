using BookingSystem.Core.Enums;
using BookingSystem.Core.Exceptions;

namespace BookingSystem.Core.Entities.Appointments;

public class Appointment
{
    public int Id { get; private set; }
    public int ClientId { get; private set; }
    public int ProfessionalId { get; private set; }
    public int ServiceId { get; private set; }
    public DateTime StartDateTime { get; private set; }
    public DateTime EndDateTime { get; private set; }
    public AppointmentStatus Status { get; private set; } = AppointmentStatus.Scheduled;
    public string? Notes { get; private set; }
    public string? CancelReason { get; private set; }

    private Appointment() { }

    public Appointment(int clientId, int professionalId, int serviceId, DateTime startDateTime, int durationMinutes, string? notes)
    {
        ClientId = clientId;
        ProfessionalId = professionalId;
        ServiceId = serviceId;
        StartDateTime = startDateTime;
        EndDateTime = startDateTime.AddMinutes(durationMinutes);
        Notes = notes;
    }

    public void UpdateStatus(AppointmentStatus newStatus, string? cancelReason)
    {
        if (newStatus == AppointmentStatus.Cancelled)
        {
            if (string.IsNullOrWhiteSpace(cancelReason) || cancelReason.Length < 10)
                throw new DomainException("Motivo do cancelamento obrigatório (mín. 10 caracteres).");
            CancelReason = cancelReason;
        }
        Status = newStatus;
    }

    public void Reschedule(DateTime newStartDateTime, int durationMinutes, int? newProfessionalId, string? newNotes)
    {
        if (Status == AppointmentStatus.Completed || Status == AppointmentStatus.Cancelled)
            throw new DomainException("Não é possível reagendar um agendamento concluído ou cancelado.");
        StartDateTime = newStartDateTime;
        EndDateTime = newStartDateTime.AddMinutes(durationMinutes);
        if (newProfessionalId.HasValue)
            ProfessionalId = newProfessionalId.Value;
        if (newNotes != null)
            Notes = newNotes;
    }

    public void ValidateCanDelete()
    {
        if (Status == AppointmentStatus.InProgress || Status == AppointmentStatus.Completed)
            throw new DomainException("Não é possível excluir um agendamento em andamento ou concluído.");
    }
}
