using BookingSystem.Application.ViewModels.Auth;

namespace BookingSystem.Application.Interfaces.UseCases.Auth;

public interface IGetMeUseCase
{
    Task<UserViewModel> Execute(Guid userId);
}
