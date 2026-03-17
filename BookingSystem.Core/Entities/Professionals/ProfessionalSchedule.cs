namespace BookingSystem.Core.Entities.Professionals;

public class ProfessionalSchedule
{
    public int Id { get; private set; }
    public int ProfessionalId { get; private set; }
    public DayOfWeek DayOfWeek { get; private set; }
    public TimeOnly StartTime { get; private set; }
    public TimeOnly EndTime { get; private set; }
    public bool IsWorking { get; private set; }

    private ProfessionalSchedule() { }

    public ProfessionalSchedule(int professionalId, DayOfWeek dayOfWeek, TimeOnly startTime, TimeOnly endTime, bool isWorking)
    {
        ProfessionalId = professionalId;
        DayOfWeek = dayOfWeek;
        StartTime = startTime;
        EndTime = endTime;
        IsWorking = isWorking;
    }

    public void SetProperties(TimeOnly startTime, TimeOnly endTime, bool isWorking)
    {
        StartTime = startTime;
        EndTime = endTime;
        IsWorking = isWorking;
    }
}
