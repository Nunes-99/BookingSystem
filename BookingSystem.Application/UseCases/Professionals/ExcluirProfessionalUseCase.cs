using BookingSystem.Application.Interfaces.UseCases.Professionals;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Professionals;

namespace BookingSystem.Application.UseCases.Professionals;
public class ExcluirProfessionalUseCase : IExcluirProfessionalUseCase
{
    private readonly IProfessionalRepository _repo; private readonly IUnitOfWork _uow;
    public ExcluirProfessionalUseCase(IProfessionalRepository repo, IUnitOfWork uow) { _repo = repo; _uow = uow; }
    public async Task Execute(int id) { var p = await _repo.GetById(id) ?? throw new NotFoundException("Profissional não encontrado."); p.Deactivate(); _repo.Update(p); await _uow.SaveChangesAsync(); }
}
