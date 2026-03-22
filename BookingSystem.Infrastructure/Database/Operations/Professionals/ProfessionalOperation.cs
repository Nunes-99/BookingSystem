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
            p.Schedules = schedules.Where(s => (int)s.ProfessionalId == p.Id).Select(s => new ScheduleDTO { DayOfWeek = (DayOfWeek)(int)s.DayOfWeek, StartTime = ParseTime(s.StartTime), EndTime = ParseTime(s.EndTime), IsWorking = Convert.ToBoolean(s.IsWorking) }).ToList();
        return result;
    }
    public async Task<ProfessionalDTO?> GetById(int id)
    {
        var prof = await _s.Connection.QueryFirstOrDefaultAsync<ProfessionalDTO>("SELECT Id,Name,Email,Phone,Color,IsActive FROM Professionals WHERE Id=@id", new { id }, _s.Transaction);
        if (prof == null) return null;
        var schedules = await _s.Connection.QueryAsync<dynamic>("SELECT DayOfWeek,StartTime,EndTime,IsWorking FROM ProfessionalSchedules WHERE ProfessionalId=@id", new { id }, _s.Transaction);
        prof.Schedules = schedules.Select(s => new ScheduleDTO { DayOfWeek = (DayOfWeek)(int)s.DayOfWeek, StartTime = ParseTime(s.StartTime), EndTime = ParseTime(s.EndTime), IsWorking = Convert.ToBoolean(s.IsWorking) }).ToList();
        return prof;
    }
    public async Task<ScheduleDTO?> GetSchedule(int professionalId, DayOfWeek dayOfWeek)
    {
        var s = await _s.Connection.QueryFirstOrDefaultAsync<dynamic>("SELECT DayOfWeek,StartTime,EndTime,IsWorking FROM ProfessionalSchedules WHERE ProfessionalId=@professionalId AND DayOfWeek=@day", new { professionalId, day=(int)dayOfWeek }, _s.Transaction);
        if (s == null) return null;
        return new ScheduleDTO { DayOfWeek = (DayOfWeek)(int)s.DayOfWeek, StartTime = ParseTime(s.StartTime), EndTime = ParseTime(s.EndTime), IsWorking = Convert.ToBoolean(s.IsWorking) };
    }
    private static TimeOnly ParseTime(object value) => value is TimeSpan ts ? TimeOnly.FromTimeSpan(ts) : TimeOnly.Parse(value.ToString()!);
}
