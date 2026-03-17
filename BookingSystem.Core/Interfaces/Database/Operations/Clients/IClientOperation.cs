using BookingSystem.Core.DTOs.Clients;
using BookingSystem.Core.DTOs.Shared;

namespace BookingSystem.Core.Interfaces.Database.Operations.Clients;

public interface IClientOperation
{
    Task<PagedResultDTO<ClientDTO>> GetAll(string? search, int page, int pageSize);
    Task<ClientDetailDTO?> GetById(int id);
}
