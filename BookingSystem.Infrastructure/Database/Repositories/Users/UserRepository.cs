using Microsoft.EntityFrameworkCore;
using BookingSystem.Core.Entities.Users;
using BookingSystem.Core.Interfaces.Database.Repositories.Users;
using BookingSystem.Infrastructure.Database.Context;

namespace BookingSystem.Infrastructure.Database.Repositories.Users;

public class UserRepository : IUserRepository
{
    private readonly AppDbContext _ctx;
    public UserRepository(AppDbContext ctx) { _ctx = ctx; }

    public async Task<User?> GetById(Guid id)
        => await _ctx.Users.FirstOrDefaultAsync(u => u.Id == id);
    public async Task<User?> GetByEmail(string email)
        => await _ctx.Users.FirstOrDefaultAsync(u => u.Email == email);
    public void Create(User user) => _ctx.Users.Add(user);
    public void Update(User user) => _ctx.Users.Update(user);
}
