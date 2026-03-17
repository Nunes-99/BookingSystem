using BookingSystem.Application.Interfaces.UseCases.Professionals;
using BookingSystem.Application.ViewModels.Professionals;
using BookingSystem.Core.Interfaces.Database.Operations.Professionals;

namespace BookingSystem.Application.UseCases.Professionals;
public class ConsultarListaProfessionalsUseCase : IConsultarListaProfessionalsUseCase
{
    private readonly IProfessionalOperation _op;
    public ConsultarListaProfessionalsUseCase(IProfessionalOperation op) { _op = op; }
    public async Task<List<ProfessionalViewModel>> Execute()
    {
        var profs = await _op.GetAll();
        return profs.Select(p => new ProfessionalViewModel { Id=p.Id, Name=p.Name, Email=p.Email, Phone=p.Phone, Color=p.Color, IsActive=p.IsActive,
            Schedules = p.Schedules.Select(s => new ScheduleViewModel { DayOfWeek=s.DayOfWeek, StartTime=s.StartTime, EndTime=s.EndTime, IsWorking=s.IsWorking }).ToList() }).ToList();
    }
}
