using BookingSystem.Application.InputModels.Services;
using BookingSystem.Application.Interfaces.UseCases.Services;
using BookingSystem.Core.Entities.Services;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Services;

namespace BookingSystem.Application.UseCases.Services;
public class CadastrarServiceUseCase : ICadastrarServiceUseCase
{
    private readonly IServiceRepository _repo; private readonly IUnitOfWork _uow;
    public CadastrarServiceUseCase(IServiceRepository repo, IUnitOfWork uow) { _repo = repo; _uow = uow; }
    public async Task<int> Execute(ServiceInputModel im) { im.Validar(); var s = new ServiceItem(im.Name, im.DurationMinutes, im.Price); _repo.Create(s); await _uow.SaveChangesAsync(); return s.Id; }
}
