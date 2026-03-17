using BookingSystem.Application.ViewModels.Services;
namespace BookingSystem.Application.Interfaces.UseCases.Services;
public interface IConsultarListaServicesUseCase { Task<List<ServiceViewModel>> Execute(); }
