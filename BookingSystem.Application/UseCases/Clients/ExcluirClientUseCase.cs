using BookingSystem.Application.Interfaces.UseCases.Clients;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Clients;

namespace BookingSystem.Application.UseCases.Clients;
public class ExcluirClientUseCase : IExcluirClientUseCase
{
    private readonly IClientRepository _repo; private readonly IUnitOfWork _uow;
    public ExcluirClientUseCase(IClientRepository repo, IUnitOfWork uow) { _repo = repo; _uow = uow; }
    public async Task Execute(int id) { var c = await _repo.GetById(id) ?? throw new NotFoundException("Cliente não encontrado."); c.Deactivate(); _repo.Update(c); await _uow.SaveChangesAsync(); }
}
