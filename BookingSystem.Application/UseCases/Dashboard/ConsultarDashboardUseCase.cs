using BookingSystem.Application.Interfaces.UseCases.Dashboard;
using BookingSystem.Application.ViewModels.Dashboard;
using BookingSystem.Core.Interfaces.Database.Operations.Dashboard;

namespace BookingSystem.Application.UseCases.Dashboard;
public class ConsultarDashboardUseCase : IConsultarDashboardUseCase
{
    private readonly IDashboardOperation _op;
    public ConsultarDashboardUseCase(IDashboardOperation op) { _op = op; }
    public async Task<DashboardViewModel> Execute()
    {
        var d = await _op.GetStats();
        return new DashboardViewModel
        {
            TodayCount = d.TodayCount, WeekCount = d.WeekCount, MonthCount = d.MonthCount,
            TodayRevenue = d.TodayRevenue, WeekRevenue = d.WeekRevenue, MonthRevenue = d.MonthRevenue,
            PendingCount = d.PendingCount, ConfirmedCount = d.ConfirmedCount, CompletedCount = d.CompletedCount, CancelledCount = d.CancelledCount,
            OccupancyRate = d.OccupancyRate,
            TopServices = d.TopServices.Select(s => new TopItemViewModel { Id=s.Id, Name=s.Name, Count=s.Count }).ToList(),
            TopProfessionals = d.TopProfessionals.Select(p => new TopItemViewModel { Id=p.Id, Name=p.Name, Count=p.Count }).ToList()
        };
    }
}
