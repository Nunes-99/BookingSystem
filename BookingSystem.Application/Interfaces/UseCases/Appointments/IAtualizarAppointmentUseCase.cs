using BookingSystem.Application.InputModels.Appointments;
using BookingSystem.Application.ViewModels.Appointments;
namespace BookingSystem.Application.Interfaces.UseCases.Appointments;
public interface IAtualizarAppointmentUseCase { Task<AppointmentViewModel> Execute(int id, AppointmentUpdateInputModel inputModel); }
