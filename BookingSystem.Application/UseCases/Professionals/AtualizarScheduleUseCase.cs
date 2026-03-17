using BookingSystem.Application.InputModels.Professionals;
using BookingSystem.Application.Interfaces.UseCases.Professionals;
using BookingSystem.Core.Entities.Professionals;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database;
using BookingSystem.Core.Interfaces.Database.Repositories.Professionals;

namespace BookingSystem.Application.UseCases.Professionals;
public class AtualizarScheduleUseCase : IAtualizarScheduleUseCase
{
    private readonly IProfessionalRepository _repo; private readonly IUnitOfWork _uow;
    public AtualizarScheduleUseCase(IProfessionalRepository repo, IUnitOfWork uow) { _repo = repo; _uow = uow; }
    public async Task Execute(int professionalId, ScheduleInputModel inputModel)
    {
        var prof = await _repo.GetByIdWithSchedules(professionalId) ?? throw new NotFoundException("Profissional não encontrado.");
        foreach (var s in inputModel.Schedules)
        {
            var existing = prof.Schedules.FirstOrDefault(x => x.DayOfWeek == s.DayOfWeek);
            if (existing != null) existing.SetProperties(s.StartTime, s.EndTime, s.IsWorking);
            else prof.Schedules.Add(new ProfessionalSchedule(professionalId, s.DayOfWeek, s.StartTime, s.EndTime, s.IsWorking));
        }
        _repo.Update(prof);
        await _uow.SaveChangesAsync();
    }
}
