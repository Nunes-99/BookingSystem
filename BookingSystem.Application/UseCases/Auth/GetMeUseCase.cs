using BookingSystem.Application.Interfaces.UseCases.Auth;
using BookingSystem.Application.ViewModels.Auth;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database.Repositories.Users;

namespace BookingSystem.Application.UseCases.Auth;

public class GetMeUseCase : IGetMeUseCase
{
    private readonly IUserRepository _userRepo;
    public GetMeUseCase(IUserRepository userRepo) { _userRepo = userRepo; }

    public async Task<UserViewModel> Execute(Guid userId)
    {
        var user = await _userRepo.GetById(userId)
            ?? throw new NotFoundException("Usuário não encontrado.");

        return new UserViewModel { Id = user.Id, Name = user.Name, Email = user.Email };
    }
}
