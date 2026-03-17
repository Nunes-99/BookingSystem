using BookingSystem.Application.InputModels.Appointments;
using BookingSystem.Application.ViewModels.Appointments;
namespace BookingSystem.Application.Interfaces.UseCases.Appointments;
public interface ICadastrarAppointmentUseCase { Task<AppointmentViewModel> Execute(AppointmentInputModel inputModel); }
