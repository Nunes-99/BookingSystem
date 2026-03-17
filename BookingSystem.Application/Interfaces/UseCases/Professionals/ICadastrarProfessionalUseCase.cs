using BookingSystem.Application.InputModels.Professionals;
namespace BookingSystem.Application.Interfaces.UseCases.Professionals;
public interface ICadastrarProfessionalUseCase { Task<int> Execute(ProfessionalInputModel inputModel); }
