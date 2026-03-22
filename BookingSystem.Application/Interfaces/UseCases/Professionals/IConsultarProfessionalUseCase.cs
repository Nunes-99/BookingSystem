using BookingSystem.Application.ViewModels.Professionals;
namespace BookingSystem.Application.Interfaces.UseCases.Professionals;
public interface IConsultarProfessionalUseCase { Task<ProfessionalViewModel> Execute(int id); }
