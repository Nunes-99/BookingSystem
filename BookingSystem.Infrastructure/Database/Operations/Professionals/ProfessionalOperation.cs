using Dapper;
using BookingSystem.Core.DTOs.Professionals;
using BookingSystem.Core.Interfaces.Database.Operations.Professionals;
using BookingSystem.Infrastructure.Database.UnitOfWork;
namespace BookingSystem.Infrastructure.Database.Operations.Professionals;
public class ProfessionalOperation : IProfessionalOperation
{
    private readonly DbSession _s;
    public ProfessionalOperation(DbSession s) { _s = s; }
    public async Task<List<ProfessionalDTO>> GetAll()
    {
        var profs = await _s.Connection.QueryAsync<ProfessionalDTO>("SELECT Id,Name,Email,Phone,Color,IsActive FROM Professionals ORDER BY Name", transaction: _s.Transaction);
        var schedules = await _s.Connection.QueryAsync<dynamic>("SELECT ProfessionalId,DayOfWeek,StartTime,EndTime,IsWorking FROM ProfessionalSchedules", transaction: _s.Transaction);
        var result = profs.ToList();
        foreach (var p in result)
            p.Schedules = schedules.Where(s => (int)s.ProfessionalId == p.Id).Select(s => new ScheduleDTO { DayOfWeek = (DayOfWeek)(int)s.DayOfWeek, StartTime = TimeOnly.FromTimeSpan((TimeSpan)s.StartTime), EndTime = TimeOnly.FromTimeSpan((TimeSpan)s.EndTime), IsWorking = (bool)s.IsWorking }).ToList();
        return result;
    }
    public async Task<ScheduleDTO?> GetSchedule(int professionalId, DayOfWeek dayOfWeek)
    {
        var s = await _s.Connection.QueryFirstOrDefaultAsync<dynamic>("SELECT DayOfWeek,StartTime,EndTime,IsWorking FROM ProfessionalSchedules WHERE ProfessionalId=@professionalId AND DayOfWeek=@day", new { professionalId, day=(int)dayOfWeek }, _s.Transaction);
        if (s == null) return null;
        return new ScheduleDTO { DayOfWeek = (DayOfWeek)(int)s.DayOfWeek, StartTime = TimeOnly.FromTimeSpan((TimeSpan)s.StartTime), EndTime = TimeOnly.FromTimeSpan((TimeSpan)s.EndTime), IsWorking = (bool)s.IsWorking };
    }
}
