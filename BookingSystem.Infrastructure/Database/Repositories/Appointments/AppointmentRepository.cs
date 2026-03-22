using Microsoft.EntityFrameworkCore;
using BookingSystem.Core.Entities.Appointments;
using BookingSystem.Core.Enums;
using BookingSystem.Core.Interfaces.Database.Repositories.Appointments;
using BookingSystem.Infrastructure.Database.Context;
namespace BookingSystem.Infrastructure.Database.Repositories.Appointments;
public class AppointmentRepository : IAppointmentRepository
{
    private readonly AppDbContext _ctx;
    public AppointmentRepository(AppDbContext ctx) { _ctx = ctx; }
    public async Task<Appointment?> GetById(int id) => await _ctx.Appointments.FirstOrDefaultAsync(a => a.Id == id);
    public void Create(Appointment appointment) => _ctx.Appointments.Add(appointment);
    public void Update(Appointment appointment) => _ctx.Appointments.Update(appointment);
    public async Task<List<Appointment>> GetByDateAndProfessional(int professionalId, DateOnly date, AppointmentStatus[] excludeStatuses)
    {
        return await _ctx.Appointments.Where(a => a.ProfessionalId == professionalId
            && a.StartDateTime.Date == date.ToDateTime(TimeOnly.MinValue).Date
            && !excludeStatuses.Contains(a.Status)).ToListAsync();
    }
    public void Delete(Appointment appointment) => _ctx.Appointments.Remove(appointment);
}
