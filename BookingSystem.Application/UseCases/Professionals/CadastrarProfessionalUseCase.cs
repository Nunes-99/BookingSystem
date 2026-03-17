using BookingSystem.Application.InputModels.Professionals;
using BookingSystem.Application.Interfaces.UseCases.Professionals;
using BookingSystem.Core.Entities.Professionals;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Professionals;

namespace BookingSystem.Application.UseCases.Professionals;
public class CadastrarProfessionalUseCase : ICadastrarProfessionalUseCase
{
    private readonly IProfessionalRepository _repo; private readonly IUnitOfWork _uow;
    public CadastrarProfessionalUseCase(IProfessionalRepository repo, IUnitOfWork uow) { _repo = repo; _uow = uow; }
    public async Task<int> Execute(ProfessionalInputModel im) { im.Validar(); var p = new Professional(im.Name, im.Email, im.Phone, im.Color); _repo.Create(p); await _uow.SaveChangesAsync(); return p.Id; }
}
