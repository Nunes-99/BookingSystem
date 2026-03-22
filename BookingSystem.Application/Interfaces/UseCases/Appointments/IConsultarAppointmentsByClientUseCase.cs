using BookingSystem.Application.ViewModels.Appointments;
namespace BookingSystem.Application.Interfaces.UseCases.Appointments;
public interface IConsultarAppointmentsByClientUseCase { Task<List<AppointmentViewModel>> Execute(int clientId); }
