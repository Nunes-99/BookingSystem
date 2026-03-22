using Microsoft.EntityFrameworkCore;
using BookingSystem.Core.Entities.Users;
using BookingSystem.Core.Interfaces.Database.Repositories.Users;
using BookingSystem.Infrastructure.Database.Context;

namespace BookingSystem.Infrastructure.Database.Repositories.Users;

public class RefreshTokenRepository : IRefreshTokenRepository
{
    private readonly AppDbContext _ctx;
    public RefreshTokenRepository(AppDbContext ctx) { _ctx = ctx; }

    public async Task<RefreshToken?> GetByToken(string token)
        => await _ctx.RefreshTokens.FirstOrDefaultAsync(r => r.Token == token);
    public async Task<List<RefreshToken>> GetByUserId(Guid userId)
        => await _ctx.RefreshTokens.Where(r => r.UserId == userId).ToListAsync();
    public void Create(RefreshToken refreshToken) => _ctx.RefreshTokens.Add(refreshToken);
    public void Update(RefreshToken refreshToken) => _ctx.RefreshTokens.Update(refreshToken);
}
