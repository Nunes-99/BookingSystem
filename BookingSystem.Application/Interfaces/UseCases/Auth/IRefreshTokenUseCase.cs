using BookingSystem.Application.InputModels.Auth;
using BookingSystem.Application.ViewModels.Auth;

namespace BookingSystem.Application.Interfaces.UseCases.Auth;

public interface IRefreshTokenUseCase
{
    Task<AuthViewModel> Execute(RefreshTokenInputModel inputModel);
}
