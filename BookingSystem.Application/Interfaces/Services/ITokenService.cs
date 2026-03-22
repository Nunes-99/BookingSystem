using BookingSystem.Core.Entities.Users;

namespace BookingSystem.Application.Interfaces.Services;

public interface ITokenService
{
    string GenerateAccessToken(User user);
    string GenerateRefreshToken();
}
