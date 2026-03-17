using BookingSystem.Core.Entities.Services;

namespace BookingSystem.Core.Interfaces.Database.Repositories.Services;

public interface IServiceRepository
{
    Task<ServiceItem?> GetById(int id);
    void Create(ServiceItem service);
    void Update(ServiceItem service);
}
