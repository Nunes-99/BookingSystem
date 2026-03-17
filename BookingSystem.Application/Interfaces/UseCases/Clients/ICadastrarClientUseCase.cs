using BookingSystem.Application.InputModels.Clients;
namespace BookingSystem.Application.Interfaces.UseCases.Clients;
public interface ICadastrarClientUseCase { Task<int> Execute(ClientInputModel inputModel); }
