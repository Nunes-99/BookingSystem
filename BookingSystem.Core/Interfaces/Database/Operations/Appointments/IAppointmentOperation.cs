using BookingSystem.Core.DTOs.Appointments;
using BookingSystem.Core.Enums;

namespace BookingSystem.Core.Interfaces.Database.Operations.Appointments;

public interface IAppointmentOperation
{
    Task<List<AppointmentDTO>> GetAll(DateTime? date, int? professionalId, AppointmentStatus? status);
    Task<List<AppointmentDTO>> GetToday();
    Task<List<AppointmentDTO>> GetByClientId(int clientId);
    Task<List<AppointmentDTO>> GetForExport(DateTime? startDate, DateTime? endDate, int? professionalId, AppointmentStatus? status);
}
