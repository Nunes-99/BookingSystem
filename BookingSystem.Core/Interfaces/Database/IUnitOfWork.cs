namespace BookingSystem.Core.Interfaces.Database;

public interface IUnitOfWork : IDisposable
{
    Task SaveChangesAsync();
}
