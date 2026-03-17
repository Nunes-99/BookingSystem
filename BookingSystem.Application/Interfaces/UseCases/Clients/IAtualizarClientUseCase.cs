using BookingSystem.Application.InputModels.Clients;
namespace BookingSystem.Application.Interfaces.UseCases.Clients;
public interface IAtualizarClientUseCase { Task Execute(int id, ClientInputModel inputModel); }
