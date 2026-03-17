using BookingSystem.Application.ViewModels.Professionals;
namespace BookingSystem.Application.Interfaces.UseCases.Professionals;
public interface IConsultarListaProfessionalsUseCase { Task<List<ProfessionalViewModel>> Execute(); }
