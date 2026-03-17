using BookingSystem.Application.ViewModels.Appointments;
namespace BookingSystem.Application.Interfaces.UseCases.Professionals;
public interface IConsultarAvailableSlotsUseCase { Task<List<TimeSlotViewModel>> Execute(int professionalId, DateOnly date, int serviceId); }
