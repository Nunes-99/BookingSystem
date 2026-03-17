using Dapper;
using BookingSystem.Core.DTOs.Appointments;
using BookingSystem.Core.Enums;
using BookingSystem.Core.Interfaces.Database.Operations.Appointments;
using BookingSystem.Infrastructure.Database.UnitOfWork;
namespace BookingSystem.Infrastructure.Database.Operations.Appointments;
public class AppointmentOperation : IAppointmentOperation
{
    private readonly DbSession _s;
    public AppointmentOperation(DbSession s) { _s = s; }
    public async Task<List<AppointmentDTO>> GetAll(DateTime? date, int? professionalId, AppointmentStatus? status)
    {
        var where = "WHERE 1=1";
        if (date.HasValue) where += " AND CAST(a.StartDateTime AS DATE) = CAST(@date AS DATE)";
        if (professionalId.HasValue) where += " AND a.ProfessionalId = @professionalId";
        if (status.HasValue) where += " AND a.Status = @status";
        var sql = $@"SELECT a.Id,a.ClientId,c.Name AS ClientName,a.ProfessionalId,p.Name AS ProfessionalName,p.Color AS ProfessionalColor,a.ServiceId,s.Name AS ServiceName,s.DurationMinutes,s.Price,a.StartDateTime,a.EndDateTime,a.Status,a.Notes,a.CancelReason FROM Appointments a INNER JOIN Clients c ON c.Id=a.ClientId INNER JOIN Professionals p ON p.Id=a.ProfessionalId INNER JOIN Services s ON s.Id=a.ServiceId {where} ORDER BY a.StartDateTime";
        var r = await _s.Connection.QueryAsync<AppointmentDTO>(sql, new { date, professionalId, status=status?.ToString() }, _s.Transaction);
        return r.ToList();
    }
    public async Task<List<AppointmentDTO>> GetToday()
    {
        return await GetAll(DateTime.Today, null, null);
    }
}
