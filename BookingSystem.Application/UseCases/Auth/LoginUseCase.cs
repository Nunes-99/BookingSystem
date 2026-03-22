using BookingSystem.Application.InputModels.Auth;
using BookingSystem.Application.Interfaces.Services;
using BookingSystem.Application.Interfaces.UseCases.Auth;
using BookingSystem.Application.ViewModels.Auth;
using BookingSystem.Core.Entities.Users;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Users;

namespace BookingSystem.Application.UseCases.Auth;

public class LoginUseCase : ILoginUseCase
{
    private readonly IUserRepository _userRepo;
    private readonly IRefreshTokenRepository _refreshTokenRepo;
    private readonly ITokenService _tokenService;
    private readonly IUnitOfWork _unitOfWork;

    public LoginUseCase(IUserRepository userRepo, IRefreshTokenRepository refreshTokenRepo,
        ITokenService tokenService, IUnitOfWork unitOfWork)
    {
        _userRepo = userRepo;
        _refreshTokenRepo = refreshTokenRepo;
        _tokenService = tokenService;
        _unitOfWork = unitOfWork;
    }

    public async Task<AuthViewModel> Execute(LoginInputModel inputModel)
    {
        inputModel.Validar();

        var user = await _userRepo.GetByEmail(inputModel.Email.ToLower())
            ?? throw new DomainException("Email ou senha inválidos.");

        if (!BCrypt.Net.BCrypt.Verify(inputModel.Password, user.PasswordHash))
            throw new DomainException("Email ou senha inválidos.");

        if (!user.IsActive)
            throw new DomainException("Usuário inativo.");

        user.UpdateLastLogin();
        _userRepo.Update(user);

        var accessToken = _tokenService.GenerateAccessToken(user);
        var refreshTokenStr = _tokenService.GenerateRefreshToken();
        var refreshToken = new RefreshToken(user.Id, refreshTokenStr);
        _refreshTokenRepo.Create(refreshToken);

        await _unitOfWork.SaveChangesAsync();

        return new AuthViewModel
        {
            AccessToken = accessToken,
            RefreshToken = refreshTokenStr,
            ExpiresAt = DateTime.UtcNow.AddMinutes(60),
            User = new UserViewModel { Id = user.Id, Name = user.Name, Email = user.Email }
        };
    }
}
