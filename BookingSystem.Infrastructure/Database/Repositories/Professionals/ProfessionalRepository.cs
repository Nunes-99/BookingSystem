using Microsoft.EntityFrameworkCore;
using BookingSystem.Core.Entities.Professionals;
using BookingSystem.Core.Interfaces.Database.Repositories.Professionals;
using BookingSystem.Infrastructure.Database.Context;
namespace BookingSystem.Infrastructure.Database.Repositories.Professionals;
public class ProfessionalRepository : IProfessionalRepository
{
    private readonly AppDbContext _ctx;
    public ProfessionalRepository(AppDbContext ctx) { _ctx = ctx; }
    public async Task<Professional?> GetById(int id) => await _ctx.Professionals.FirstOrDefaultAsync(p => p.Id == id);
    public async Task<Professional?> GetByIdWithSchedules(int id) => await _ctx.Professionals.Include(p => p.Schedules).FirstOrDefaultAsync(p => p.Id == id);
    public void Create(Professional professional) => _ctx.Professionals.Add(professional);
    public void Update(Professional professional) => _ctx.Professionals.Update(professional);
}
