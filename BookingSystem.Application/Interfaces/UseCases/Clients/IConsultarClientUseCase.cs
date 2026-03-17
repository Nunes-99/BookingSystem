using BookingSystem.Application.ViewModels.Clients;
namespace BookingSystem.Application.Interfaces.UseCases.Clients;
public interface IConsultarClientUseCase { Task<ClientDetailViewModel> Execute(int id); }
