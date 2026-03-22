namespace BookingSystem.Application.ViewModels.Dashboard;

public class DashboardViewModel
{
    public int TodayCount { get; set; }
    public int WeekCount { get; set; }
    public int MonthCount { get; set; }
    public decimal TodayRevenue { get; set; }
    public decimal WeekRevenue { get; set; }
    public decimal MonthRevenue { get; set; }
    public int PendingCount { get; set; }
    public int ConfirmedCount { get; set; }
    public int CompletedCount { get; set; }
    public int CancelledCount { get; set; }
    public List<TopItemViewModel> TopServices { get; set; } = [];
    public List<TopItemViewModel> TopProfessionals { get; set; } = [];
    public decimal OccupancyRate { get; set; }
}

public class TopItemViewModel
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Count { get; set; }
}
