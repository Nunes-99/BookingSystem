using BookingSystem.Application.InputModels.Professionals;
namespace BookingSystem.Application.Interfaces.UseCases.Professionals;
public interface IAtualizarProfessionalUseCase { Task Execute(int id, ProfessionalInputModel inputModel); }
