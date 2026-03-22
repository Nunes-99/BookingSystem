using BookingSystem.Core.DTOs.Services;

namespace BookingSystem.Core.Interfaces.Database.Operations.Services;

public interface IServiceOperation
{
    Task<List<ServiceDTO>> GetAll();
    Task<ServiceDTO?> GetById(int id);
}
