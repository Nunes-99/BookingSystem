using BookingSystem.Core.Entities.Appointments;
using BookingSystem.Core.Enums;

namespace BookingSystem.Core.Interfaces.Database.Repositories.Appointments;

public interface IAppointmentRepository
{
    Task<Appointment?> GetById(int id);
    void Create(Appointment appointment);
    void Update(Appointment appointment);
    Task<List<Appointment>> GetByDateAndProfessional(int professionalId, DateOnly date, AppointmentStatus[] excludeStatuses);
    void Delete(Appointment appointment);
}
