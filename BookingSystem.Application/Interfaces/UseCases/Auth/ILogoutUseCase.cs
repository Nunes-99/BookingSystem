using BookingSystem.Application.InputModels.Auth;

namespace BookingSystem.Application.Interfaces.UseCases.Auth;

public interface ILogoutUseCase
{
    Task Execute(RefreshTokenInputModel inputModel);
}
