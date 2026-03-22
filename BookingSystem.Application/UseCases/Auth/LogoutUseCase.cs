using BookingSystem.Application.InputModels.Auth;
using BookingSystem.Application.Interfaces.UseCases.Auth;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Users;

namespace BookingSystem.Application.UseCases.Auth;

public class LogoutUseCase : ILogoutUseCase
{
    private readonly IRefreshTokenRepository _refreshTokenRepo;
    private readonly IUnitOfWork _unitOfWork;

    public LogoutUseCase(IRefreshTokenRepository refreshTokenRepo, IUnitOfWork unitOfWork)
    {
        _refreshTokenRepo = refreshTokenRepo;
        _unitOfWork = unitOfWork;
    }

    public async Task Execute(RefreshTokenInputModel inputModel)
    {
        inputModel.Validar();

        var storedToken = await _refreshTokenRepo.GetByToken(inputModel.RefreshToken);
        if (storedToken != null && storedToken.IsActive)
        {
            storedToken.Revoke();
            _refreshTokenRepo.Update(storedToken);
            await _unitOfWork.SaveChangesAsync();
        }
    }
}
