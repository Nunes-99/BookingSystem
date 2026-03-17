using BookingSystem.Application.InputModels.Services;
namespace BookingSystem.Application.Interfaces.UseCases.Services;
public interface IAtualizarServiceUseCase { Task Execute(int id, ServiceInputModel inputModel); }
