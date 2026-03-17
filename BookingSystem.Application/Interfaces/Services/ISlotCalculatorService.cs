using BookingSystem.Application.ViewModels.Appointments;
namespace BookingSystem.Application.Interfaces.Services;
public interface ISlotCalculatorService { Task<List<TimeSlotViewModel>> GetAvailableSlots(int professionalId, DateOnly date, int serviceDurationMinutes); }
