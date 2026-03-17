using Microsoft.EntityFrameworkCore;
using BookingSystem.Core.Entities.Appointments;
using BookingSystem.Core.Entities.Clients;
using BookingSystem.Core.Entities.Professionals;
using BookingSystem.Core.Entities.Services;

namespace BookingSystem.Infrastructure.Database.Context;
public class AppDbContext : DbContext
{
    public DbSet<Client> Clients => Set<Client>();
    public DbSet<Professional> Professionals => Set<Professional>();
    public DbSet<ProfessionalSchedule> ProfessionalSchedules => Set<ProfessionalSchedule>();
    public DbSet<ServiceItem> Services => Set<ServiceItem>();
    public DbSet<Appointment> Appointments => Set<Appointment>();
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Client>(e => { e.HasKey(x => x.Id); e.Property(x => x.Name).HasMaxLength(200).IsRequired(); e.Property(x => x.Email).HasMaxLength(200); e.Property(x => x.Phone).HasMaxLength(20); });
        modelBuilder.Entity<Professional>(e => { e.HasKey(x => x.Id); e.Property(x => x.Name).HasMaxLength(200).IsRequired(); e.Property(x => x.Color).HasMaxLength(10); e.HasMany(x => x.Schedules).WithOne().HasForeignKey(x => x.ProfessionalId).OnDelete(DeleteBehavior.Cascade); });
        modelBuilder.Entity<ProfessionalSchedule>(e => { e.HasKey(x => x.Id); e.Property(x => x.DayOfWeek).HasConversion<int>(); });
        modelBuilder.Entity<ServiceItem>(e => { e.HasKey(x => x.Id); e.Property(x => x.Name).HasMaxLength(200).IsRequired(); e.Property(x => x.Price).HasPrecision(18, 2); });
        modelBuilder.Entity<Appointment>(e => { e.HasKey(x => x.Id); e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20); e.Property(x => x.Notes).HasMaxLength(500); e.Property(x => x.CancelReason).HasMaxLength(500);
            e.HasOne<Client>().WithMany().HasForeignKey(x => x.ClientId);
            e.HasOne<Professional>().WithMany().HasForeignKey(x => x.ProfessionalId);
            e.HasOne<ServiceItem>().WithMany().HasForeignKey(x => x.ServiceId); });
    }
}
