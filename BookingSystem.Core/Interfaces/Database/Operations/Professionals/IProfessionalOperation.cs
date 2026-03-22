using BookingSystem.Core.DTOs.Professionals;

namespace BookingSystem.Core.Interfaces.Database.Operations.Professionals;

public interface IProfessionalOperation
{
    Task<List<ProfessionalDTO>> GetAll();
    Task<ProfessionalDTO?> GetById(int id);
    Task<ScheduleDTO?> GetSchedule(int professionalId, DayOfWeek dayOfWeek);
}
