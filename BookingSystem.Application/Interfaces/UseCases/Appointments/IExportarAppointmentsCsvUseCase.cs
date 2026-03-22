using BookingSystem.Core.Enums;
namespace BookingSystem.Application.Interfaces.UseCases.Appointments;
public interface IExportarAppointmentsCsvUseCase { Task<byte[]> Execute(DateTime? startDate, DateTime? endDate, int? professionalId, AppointmentStatus? status); }
