using BookingSystem.Application.InputModels.Services;
namespace BookingSystem.Application.Interfaces.UseCases.Services;
public interface ICadastrarServiceUseCase { Task<int> Execute(ServiceInputModel inputModel); }
