using BookingSystem.Application.InputModels.Clients;
using BookingSystem.Application.Interfaces.UseCases.Clients;
using BookingSystem.Core.Entities.Clients;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Clients;

namespace BookingSystem.Application.UseCases.Clients;
public class CadastrarClientUseCase : ICadastrarClientUseCase
{
    private readonly IClientRepository _repo; private readonly IUnitOfWork _uow;
    public CadastrarClientUseCase(IClientRepository repo, IUnitOfWork uow) { _repo = repo; _uow = uow; }
    public async Task<int> Execute(ClientInputModel im) { im.Validar(); var c = new Client(im.Name, im.Email, im.Phone); _repo.Create(c); await _uow.SaveChangesAsync(); return c.Id; }
}
