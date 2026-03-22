using BookingSystem.Application.InputModels.Professionals;
using BookingSystem.Application.Interfaces.UseCases.Professionals;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Professionals;

namespace BookingSystem.Application.UseCases.Professionals;
public class AtualizarProfessionalUseCase : IAtualizarProfessionalUseCase
{
    private readonly IProfessionalRepository _repo; private readonly IUnitOfWork _uow;
    public AtualizarProfessionalUseCase(IProfessionalRepository repo, IUnitOfWork uow) { _repo = repo; _uow = uow; }
    public async Task Execute(int id, ProfessionalInputModel im) { im.Validar(); var p = await _repo.GetById(id) ?? throw new NotFoundException("Profissional não encontrado."); p.SetProperties(im.Name, im.Email, im.Phone, im.Color); _repo.Update(p); await _uow.SaveChangesAsync(); }
}
