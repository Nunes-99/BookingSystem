using BookingSystem.Application.InputModels.Auth;
using BookingSystem.Application.Interfaces.Services;
using BookingSystem.Application.Interfaces.UseCases.Auth;
using BookingSystem.Application.ViewModels.Auth;
using BookingSystem.Core.Entities.Users;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Users;

namespace BookingSystem.Application.UseCases.Auth;

public class RefreshTokenUseCase : IRefreshTokenUseCase
{
    private readonly IUserRepository _userRepo;
    private readonly IRefreshTokenRepository _refreshTokenRepo;
    private readonly ITokenService _tokenService;
    private readonly IUnitOfWork _unitOfWork;

    public RefreshTokenUseCase(IUserRepository userRepo, IRefreshTokenRepository refreshTokenRepo,
        ITokenService tokenService, IUnitOfWork unitOfWork)
    {
        _userRepo = userRepo;
        _refreshTokenRepo = refreshTokenRepo;
        _tokenService = tokenService;
        _unitOfWork = unitOfWork;
    }

    public async Task<AuthViewModel> Execute(RefreshTokenInputModel inputModel)
    {
        inputModel.Validar();

        var storedToken = await _refreshTokenRepo.GetByToken(inputModel.RefreshToken)
            ?? throw new DomainException("Refresh token inválido.");

        if (!storedToken.IsActive)
            throw new DomainException("Refresh token expirado ou revogado.");

        var user = await _userRepo.GetById(storedToken.UserId)
            ?? throw new DomainException("Usuário não encontrado.");

        storedToken.Revoke();
        _refreshTokenRepo.Update(storedToken);

        var accessToken = _tokenService.GenerateAccessToken(user);
        var newRefreshTokenStr = _tokenService.GenerateRefreshToken();
        var newRefreshToken = new RefreshToken(user.Id, newRefreshTokenStr);
        _refreshTokenRepo.Create(newRefreshToken);

        await _unitOfWork.SaveChangesAsync();

        return new AuthViewModel
        {
            AccessToken = accessToken,
            RefreshToken = newRefreshTokenStr,
            ExpiresAt = DateTime.UtcNow.AddMinutes(60),
            User = new UserViewModel { Id = user.Id, Name = user.Name, Email = user.Email }
        };
    }
}
