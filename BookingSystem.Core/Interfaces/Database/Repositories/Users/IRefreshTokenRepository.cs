using BookingSystem.Core.Entities.Users;

namespace BookingSystem.Core.Interfaces.Database.Repositories.Users;

public interface IRefreshTokenRepository
{
    Task<RefreshToken?> GetByToken(string token);
    Task<List<RefreshToken>> GetByUserId(Guid userId);
    void Create(RefreshToken refreshToken);
    void Update(RefreshToken refreshToken);
}
