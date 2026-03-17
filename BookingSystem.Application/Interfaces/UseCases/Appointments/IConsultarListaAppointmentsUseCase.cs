using BookingSystem.Application.ViewModels.Appointments;
using BookingSystem.Core.Enums;
namespace BookingSystem.Application.Interfaces.UseCases.Appointments;
public interface IConsultarListaAppointmentsUseCase { Task<List<AppointmentViewModel>> Execute(DateTime? date, int? professionalId, AppointmentStatus? status); }
