using BookingSystem.Core.Entities.Users;

namespace BookingSystem.Core.Interfaces.Database.Repositories.Users;

public interface IUserRepository
{
    Task<User?> GetById(Guid id);
    Task<User?> GetByEmail(string email);
    void Create(User user);
    void Update(User user);
}
