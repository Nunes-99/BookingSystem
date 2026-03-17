using Microsoft.EntityFrameworkCore;
using BookingSystem.Core.Entities.Services;
using BookingSystem.Core.Interfaces.Database.Repositories.Services;
using BookingSystem.Infrastructure.Database.Context;
namespace BookingSystem.Infrastructure.Database.Repositories.Services;
public class ServiceRepository : IServiceRepository
{
    private readonly AppDbContext _ctx;
    public ServiceRepository(AppDbContext ctx) { _ctx = ctx; }
    public async Task<ServiceItem?> GetById(int id) => await _ctx.Services.FirstOrDefaultAsync(s => s.Id == id);
    public void Create(ServiceItem service) => _ctx.Services.Add(service);
    public void Update(ServiceItem service) => _ctx.Services.Update(service);
}
