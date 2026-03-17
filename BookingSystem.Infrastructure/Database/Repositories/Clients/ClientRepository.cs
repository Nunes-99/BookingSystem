using Microsoft.EntityFrameworkCore;
using BookingSystem.Core.Entities.Clients;
using BookingSystem.Core.Interfaces.Database.Repositories.Clients;
using BookingSystem.Infrastructure.Database.Context;
namespace BookingSystem.Infrastructure.Database.Repositories.Clients;
public class ClientRepository : IClientRepository
{
    private readonly AppDbContext _ctx;
    public ClientRepository(AppDbContext ctx) { _ctx = ctx; }
    public async Task<Client?> GetById(int id) => await _ctx.Clients.FirstOrDefaultAsync(c => c.Id == id);
    public void Create(Client client) => _ctx.Clients.Add(client);
    public void Update(Client client) => _ctx.Clients.Update(client);
    public void Delete(Client client) => _ctx.Clients.Remove(client);
}
