using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Infrastructure.Database.Context;
namespace BookingSystem.Infrastructure.Database.UnitOfWork;
public class UnitOfWork : IUnitOfWork
{
    private readonly AppDbContext _context;
    public UnitOfWork(AppDbContext context) { _context = context; }
    public async Task SaveChangesAsync() => await _context.SaveChangesAsync();
    public void Dispose() => _context?.Dispose();
}
