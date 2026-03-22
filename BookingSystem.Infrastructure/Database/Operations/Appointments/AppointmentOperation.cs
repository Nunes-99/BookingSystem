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
        if (date.HasValue) where += " AND DATE(a.StartDateTime) = DATE(@date)";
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
    public async Task<List<AppointmentDTO>> GetByClientId(int clientId)
    {
        var sql = @"SELECT a.Id,a.ClientId,c.Name AS ClientName,a.ProfessionalId,p.Name AS ProfessionalName,p.Color AS ProfessionalColor,a.ServiceId,s.Name AS ServiceName,s.DurationMinutes,s.Price,a.StartDateTime,a.EndDateTime,a.Status,a.Notes,a.CancelReason FROM Appointments a INNER JOIN Clients c ON c.Id=a.ClientId INNER JOIN Professionals p ON p.Id=a.ProfessionalId INNER JOIN Services s ON s.Id=a.ServiceId WHERE a.ClientId=@clientId ORDER BY a.StartDateTime DESC";
        var r = await _s.Connection.QueryAsync<AppointmentDTO>(sql, new { clientId }, _s.Transaction);
        return r.ToList();
    }
    public async Task<List<AppointmentDTO>> GetForExport(DateTime? startDate, DateTime? endDate, int? professionalId, AppointmentStatus? status)
    {
        var where = "WHERE 1=1";
        if (startDate.HasValue) where += " AND a.StartDateTime >= @startDate";
        if (endDate.HasValue) where += " AND a.StartDateTime <= @endDate";
        if (professionalId.HasValue) where += " AND a.ProfessionalId = @professionalId";
        if (status.HasValue) where += " AND a.Status = @status";
        var sql = $@"SELECT a.Id,a.ClientId,c.Name AS ClientName,a.ProfessionalId,p.Name AS ProfessionalName,p.Color AS ProfessionalColor,a.ServiceId,s.Name AS ServiceName,s.DurationMinutes,s.Price,a.StartDateTime,a.EndDateTime,a.Status,a.Notes,a.CancelReason FROM Appointments a INNER JOIN Clients c ON c.Id=a.ClientId INNER JOIN Professionals p ON p.Id=a.ProfessionalId INNER JOIN Services s ON s.Id=a.ServiceId {where} ORDER BY a.StartDateTime";
        var r = await _s.Connection.QueryAsync<AppointmentDTO>(sql, new { startDate, endDate, professionalId, status = status?.ToString() }, _s.Transaction);
        return r.ToList();
    }
}
