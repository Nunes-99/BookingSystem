using BookingSystem.Application.InputModels.Professionals;
namespace BookingSystem.Application.Interfaces.UseCases.Professionals;
public interface IAtualizarScheduleUseCase { Task Execute(int professionalId, ScheduleInputModel inputModel); }
