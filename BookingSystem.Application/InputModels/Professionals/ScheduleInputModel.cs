namespace BookingSystem.Application.InputModels.Professionals;
public class ScheduleInputModel
{
    public List<ScheduleItemInputModel> Schedules { get; set; } = [];
}
public class ScheduleItemInputModel
{
    public DayOfWeek DayOfWeek { get; set; }
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public bool IsWorking { get; set; }
}
