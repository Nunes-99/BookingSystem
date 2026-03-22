using BookingSystem.Application.InputModels.Auth;
using BookingSystem.Application.Interfaces.Services;
using BookingSystem.Application.Interfaces.UseCases.Auth;
using BookingSystem.Application.ViewModels.Auth;
using BookingSystem.Core.Entities.Users;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Users;

namespace BookingSystem.Application.UseCases.Auth;

public class RegisterUseCase : IRegisterUseCase
{
    private readonly IUserRepository _userRepo;
    private readonly IRefreshTokenRepository _refreshTokenRepo;
    private readonly ITokenService _tokenService;
    private readonly IUnitOfWork _unitOfWork;

    public RegisterUseCase(IUserRepository userRepo, IRefreshTokenRepository refreshTokenRepo,
        ITokenService tokenService, IUnitOfWork unitOfWork)
    {
        _userRepo = userRepo;
        _refreshTokenRepo = refreshTokenRepo;
        _tokenService = tokenService;
        _unitOfWork = unitOfWork;
    }

    public async Task<AuthViewModel> Execute(RegisterInputModel inputModel)
    {
        inputModel.Validar();

        var existing = await _userRepo.GetByEmail(inputModel.Email.ToLower());
        if (existing != null)
            throw new DomainException("Email já cadastrado.");

        var passwordHash = BCrypt.Net.BCrypt.HashPassword(inputModel.Password);
        var user = new User(inputModel.Name, inputModel.Email.ToLower(), passwordHash);
        _userRepo.Create(user);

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
