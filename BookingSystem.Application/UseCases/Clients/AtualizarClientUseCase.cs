using BookingSystem.Application.InputModels.Clients;
using BookingSystem.Application.Interfaces.UseCases.Clients;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Clients;

namespace BookingSystem.Application.UseCases.Clients;
public class AtualizarClientUseCase : IAtualizarClientUseCase
{
    private readonly IClientRepository _repo; private readonly IUnitOfWork _uow;
    public AtualizarClientUseCase(IClientRepository repo, IUnitOfWork uow) { _repo = repo; _uow = uow; }
    public async Task Execute(int id, ClientInputModel im) { im.Validar(); var c = await _repo.GetById(id) ?? throw new NotFoundException("Cliente não encontrado."); c.SetProperties(im.Name, im.Email, im.Phone); _repo.Update(c); await _uow.SaveChangesAsync(); }
}
