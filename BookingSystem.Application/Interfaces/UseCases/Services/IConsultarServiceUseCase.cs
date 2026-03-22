using BookingSystem.Application.ViewModels.Services;
namespace BookingSystem.Application.Interfaces.UseCases.Services;
public interface IConsultarServiceUseCase { Task<ServiceViewModel> Execute(int id); }
