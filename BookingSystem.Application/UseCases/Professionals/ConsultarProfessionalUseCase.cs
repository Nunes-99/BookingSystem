using BookingSystem.Application.Interfaces.UseCases.Professionals;
using BookingSystem.Application.ViewModels.Professionals;
using BookingSystem.Core.Exceptions;
using BookingSystem.Core.Interfaces.Database.Operations.Professionals;

namespace BookingSystem.Application.UseCases.Professionals;
public class ConsultarProfessionalUseCase : IConsultarProfessionalUseCase
{
    private readonly IProfessionalOperation _op;
    public ConsultarProfessionalUseCase(IProfessionalOperation op) { _op = op; }
    public async Task<ProfessionalViewModel> Execute(int id)
    {
        var p = await _op.GetById(id) ?? throw new NotFoundException("Profissional não encontrado.");
        return new ProfessionalViewModel { Id=p.Id, Name=p.Name, Email=p.Email, Phone=p.Phone, Color=p.Color, IsActive=p.IsActive,
            Schedules = p.Schedules.Select(s => new ScheduleViewModel { DayOfWeek=s.DayOfWeek, StartTime=s.StartTime, EndTime=s.EndTime, IsWorking=s.IsWorking }).ToList() };
    }
}
