using BookingSystem.Core.DTOs.Dashboard;

namespace BookingSystem.Core.Interfaces.Database.Operations.Dashboard;

public interface IDashboardOperation
{
    Task<DashboardDTO> GetStats();
}
