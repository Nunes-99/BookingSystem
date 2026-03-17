using BookingSystem.Core.Entities.Professionals;

namespace BookingSystem.Core.Interfaces.Database.Repositories.Professionals;

public interface IProfessionalRepository
{
    Task<Professional?> GetById(int id);
    Task<Professional?> GetByIdWithSchedules(int id);
    void Create(Professional professional);
    void Update(Professional professional);
}
