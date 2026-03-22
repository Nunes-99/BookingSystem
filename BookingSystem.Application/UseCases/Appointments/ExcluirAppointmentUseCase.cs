using BookingSystem.Application.Interfaces.UseCases.Appointments;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Appointments;

namespace BookingSystem.Application.UseCases.Appointments;
public class ExcluirAppointmentUseCase : IExcluirAppointmentUseCase
{
    private readonly IAppointmentRepository _repo; private readonly IUnitOfWork _uow;
    public ExcluirAppointmentUseCase(IAppointmentRepository repo, IUnitOfWork uow) { _repo = repo; _uow = uow; }
    public async Task Execute(int id)
    {
        var appt = await _repo.GetById(id) ?? throw new NotFoundException("Agendamento não encontrado.");
        appt.ValidateCanDelete();
        _repo.Delete(appt);
        await _uow.SaveChangesAsync();
    }
}
