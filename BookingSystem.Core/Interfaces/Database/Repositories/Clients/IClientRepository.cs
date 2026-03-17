using BookingSystem.Core.Entities.Clients;

namespace BookingSystem.Core.Interfaces.Database.Repositories.Clients;

public interface IClientRepository
{
    Task<Client?> GetById(int id);
    void Create(Client client);
    void Update(Client client);
    void Delete(Client client);
}
