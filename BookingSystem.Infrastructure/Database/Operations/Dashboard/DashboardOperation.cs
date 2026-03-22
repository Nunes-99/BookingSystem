using Dapper;
using BookingSystem.Core.DTOs.Dashboard;
using BookingSystem.Core.Interfaces.Database.Operations.Dashboard;
using BookingSystem.Infrastructure.Database.UnitOfWork;

namespace BookingSystem.Infrastructure.Database.Operations.Dashboard;

public class DashboardOperation : IDashboardOperation
{
    private readonly DbSession _s;
    public DashboardOperation(DbSession s) { _s = s; }

    public async Task<DashboardDTO> GetStats()
    {
        var today = DateTime.Today;
        var tomorrow = today.AddDays(1);
        var startOfWeek = today.AddDays(-(int)today.DayOfWeek);
        var startOfMonth = new DateTime(today.Year, today.Month, 1);

        var countsSql = @"
            SELECT
                SUM(CASE WHEN DATE(a.StartDateTime) = DATE(@today) THEN 1 ELSE 0 END) AS TodayCount,
                SUM(CASE WHEN a.StartDateTime >= @startOfWeek AND a.StartDateTime < @tomorrow THEN 1 ELSE 0 END) AS WeekCount,
                SUM(CASE WHEN a.StartDateTime >= @startOfMonth AND a.StartDateTime < @tomorrow THEN 1 ELSE 0 END) AS MonthCount,
                SUM(CASE WHEN DATE(a.StartDateTime) = DATE(@today) AND a.Status != 'Cancelled' THEN s.Price ELSE 0 END) AS TodayRevenue,
                SUM(CASE WHEN a.StartDateTime >= @startOfWeek AND a.StartDateTime < @tomorrow AND a.Status != 'Cancelled' THEN s.Price ELSE 0 END) AS WeekRevenue,
                SUM(CASE WHEN a.StartDateTime >= @startOfMonth AND a.StartDateTime < @tomorrow AND a.Status != 'Cancelled' THEN s.Price ELSE 0 END) AS MonthRevenue,
                SUM(CASE WHEN a.Status = 'Scheduled' THEN 1 ELSE 0 END) AS PendingCount,
                SUM(CASE WHEN a.Status = 'Confirmed' THEN 1 ELSE 0 END) AS ConfirmedCount,
                SUM(CASE WHEN a.Status = 'Completed' THEN 1 ELSE 0 END) AS CompletedCount,
                SUM(CASE WHEN a.Status = 'Cancelled' THEN 1 ELSE 0 END) AS CancelledCount
            FROM Appointments a
            INNER JOIN Services s ON s.Id = a.ServiceId";

        var dto = await _s.Connection.QueryFirstOrDefaultAsync<DashboardDTO>(countsSql, new { today = today.ToString("yyyy-MM-dd"), tomorrow = tomorrow.ToString("yyyy-MM-dd"), startOfWeek = startOfWeek.ToString("yyyy-MM-dd"), startOfMonth = startOfMonth.ToString("yyyy-MM-dd") }, _s.Transaction)
            ?? new DashboardDTO();

        var topServicesSql = @"
            SELECT s.Id, s.Name, COUNT(*) AS Count
            FROM Appointments a INNER JOIN Services s ON s.Id = a.ServiceId
            WHERE a.Status != 'Cancelled'
            GROUP BY s.Id, s.Name ORDER BY COUNT(*) DESC LIMIT 5";
        dto.TopServices = (await _s.Connection.QueryAsync<TopItemDTO>(topServicesSql, transaction: _s.Transaction)).ToList();

        var topProfsSql = @"
            SELECT p.Id, p.Name, COUNT(*) AS Count
            FROM Appointments a INNER JOIN Professionals p ON p.Id = a.ProfessionalId
            WHERE a.Status != 'Cancelled'
            GROUP BY p.Id, p.Name ORDER BY COUNT(*) DESC LIMIT 5";
        dto.TopProfessionals = (await _s.Connection.QueryAsync<TopItemDTO>(topProfsSql, transaction: _s.Transaction)).ToList();

        // Occupancy rate: appointments today vs total available slots today
        var totalAppointmentsToday = dto.TodayCount;
        var totalSlotsSql = @"
            SELECT COALESCE(SUM(
                (CAST(SUBSTR(ps.EndTime, 1, 2) AS INTEGER) * 60 + CAST(SUBSTR(ps.EndTime, 4, 2) AS INTEGER)
               - CAST(SUBSTR(ps.StartTime, 1, 2) AS INTEGER) * 60 - CAST(SUBSTR(ps.StartTime, 4, 2) AS INTEGER)) / 30
            ), 0)
            FROM ProfessionalSchedules ps
            WHERE ps.DayOfWeek = @dayOfWeek AND ps.IsWorking = 1";
        var totalSlots = await _s.Connection.ExecuteScalarAsync<int>(totalSlotsSql, new { dayOfWeek = (int)today.DayOfWeek }, _s.Transaction);
        dto.OccupancyRate = totalSlots > 0 ? Math.Round((decimal)totalAppointmentsToday / totalSlots * 100, 2) : 0;

        return dto;
    }
}
