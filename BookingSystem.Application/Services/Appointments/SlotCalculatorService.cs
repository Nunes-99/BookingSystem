using BookingSystem.Application.Interfaces.Services;
using BookingSystem.Application.ViewModels.Appointments;
using BookingSystem.Core.Enums;
using BookingSystem.Core.Interfaces.Database.Operations.Professionals;
using BookingSystem.Core.Interfaces.Database.Repositories.Appointments;

namespace BookingSystem.Application.Services.Appointments;
public class SlotCalculatorService : ISlotCalculatorService
{
    private readonly IProfessionalOperation _profOperation;
    private readonly IAppointmentRepository _apptRepo;
    public SlotCalculatorService(IProfessionalOperation profOperation, IAppointmentRepository apptRepo) { _profOperation = profOperation; _apptRepo = apptRepo; }

    public async Task<List<TimeSlotViewModel>> GetAvailableSlots(int professionalId, DateOnly date, int serviceDurationMinutes)
    {
        var schedule = await _profOperation.GetSchedule(professionalId, date.DayOfWeek);
        if (schedule == null || !schedule.IsWorking) return [];

        var booked = await _apptRepo.GetByDateAndProfessional(professionalId, date, [AppointmentStatus.Cancelled, AppointmentStatus.Completed]);

        var slots = new List<TimeSlotViewModel>();
        var current = schedule.StartTime;
        var lastPossible = schedule.EndTime.Add(TimeSpan.FromMinutes(-serviceDurationMinutes));

        while (current <= lastPossible)
        {
            var slotEnd = current.Add(TimeSpan.FromMinutes(serviceDurationMinutes));
            var isAvailable = !booked.Any(b =>
                b.StartDateTime.TimeOfDay < slotEnd.ToTimeSpan() &&
                b.EndDateTime.TimeOfDay > current.ToTimeSpan());
            slots.Add(new TimeSlotViewModel(current, slotEnd, isAvailable));
            current = current.Add(TimeSpan.FromMinutes(30));
        }
        return slots;
    }
}
