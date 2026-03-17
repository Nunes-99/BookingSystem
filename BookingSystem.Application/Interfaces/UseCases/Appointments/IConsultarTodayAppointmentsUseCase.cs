using BookingSystem.Application.ViewModels.Appointments;
namespace BookingSystem.Application.Interfaces.UseCases.Appointments;
public interface IConsultarTodayAppointmentsUseCase { Task<List<AppointmentViewModel>> Execute(); }
