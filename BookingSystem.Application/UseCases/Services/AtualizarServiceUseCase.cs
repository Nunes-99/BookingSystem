using BookingSystem.Application.InputModels.Services;
using BookingSystem.Application.Interfaces.UseCases.Services;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Services;

namespace BookingSystem.Application.UseCases.Services;
public class AtualizarServiceUseCase : IAtualizarServiceUseCase
{
    private readonly IServiceRepository _repo; private readonly IUnitOfWork _uow;
    public AtualizarServiceUseCase(IServiceRepository repo, IUnitOfWork uow) { _repo = repo; _uow = uow; }
    public async Task Execute(int id, ServiceInputModel im) { im.Validar(); var s = await _repo.GetById(id) ?? throw new NotFoundException("Serviço não encontrado."); s.SetProperties(im.Name, im.DurationMinutes, im.Price); _repo.Update(s); await _uow.SaveChangesAsync(); }
}
