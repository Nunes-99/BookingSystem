namespace BookingSystem.Application.ViewModels.Appointments;
public class TimeSlotViewModel
{
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public bool IsAvailable { get; set; }
    public TimeSlotViewModel() { }
    public TimeSlotViewModel(TimeOnly start, TimeOnly end, bool available) { StartTime = start; EndTime = end; IsAvailable = available; }
}
