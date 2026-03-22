using BookingSystem.Application.ViewModels.Dashboard;
namespace BookingSystem.Application.Interfaces.UseCases.Dashboard;
public interface IConsultarDashboardUseCase { Task<DashboardViewModel> Execute(); }
