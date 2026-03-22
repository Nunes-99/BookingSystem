using BookingSystem.API.Extensions;
using BookingSystem.API.Hubs;
using BookingSystem.API.Middlewares;
using BookingSystem.Core.Entities.Users;
using BookingSystem.Infrastructure.Database.Context;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(o => { o.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter()); });
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddSignalR();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:4200")
            .AllowAnyHeader().AllowAnyMethod().AllowCredentials();
    });
});

builder.Services.AddProjectServices(builder.Configuration);
builder.Services.AddJwtAuthentication(builder.Configuration);

var app = builder.Build();
app.UseMiddleware<ErrorHandlingMiddleware>();
if (app.Environment.IsDevelopment()) { app.UseSwagger(); app.UseSwaggerUI(); }
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHub<AppointmentHub>("/hubs/appointments");

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();

    if (!await db.Users.AnyAsync())
    {
        var passwordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123");
        var adminUser = new User("Admin", "admin@demo.com", passwordHash);
        db.Users.Add(adminUser);
        await db.SaveChangesAsync();
    }

    await SeedData.Initialize(db);
}

app.Run();

public static class SeedData
{
    public static async Task Initialize(AppDbContext context)
    {
        if (context.Professionals.Any()) return;

        var profs = new[]
        {
            new BookingSystem.Core.Entities.Professionals.Professional("Ana Silva", "ana@demo.com", "(11) 99999-0001", "#4CAF50"),
            new BookingSystem.Core.Entities.Professionals.Professional("Carlos Santos", "carlos@demo.com", "(11) 99999-0002", "#2196F3"),
            new BookingSystem.Core.Entities.Professionals.Professional("Maria Oliveira", "maria@demo.com", "(11) 99999-0003", "#FF9800"),
        };
        context.Professionals.AddRange(profs);
        await context.SaveChangesAsync();

        foreach (var prof in profs)
        {
            for (int day = 1; day <= 6; day++)
            {
                var start = day == 6 ? new TimeOnly(8, 0) : new TimeOnly(8, 0);
                var end = day == 6 ? new TimeOnly(12, 0) : new TimeOnly(18, 0);
                context.ProfessionalSchedules.Add(new BookingSystem.Core.Entities.Professionals.ProfessionalSchedule(
                    prof.Id, (DayOfWeek)day, start, end, true));
            }
            context.ProfessionalSchedules.Add(new BookingSystem.Core.Entities.Professionals.ProfessionalSchedule(
                prof.Id, DayOfWeek.Sunday, new TimeOnly(8, 0), new TimeOnly(12, 0), false));
        }
        await context.SaveChangesAsync();

        var services = new[]
        {
            new BookingSystem.Core.Entities.Services.ServiceItem("Consulta Geral", 30, 150),
            new BookingSystem.Core.Entities.Services.ServiceItem("Avaliação Completa", 60, 280),
            new BookingSystem.Core.Entities.Services.ServiceItem("Retorno", 15, 80),
            new BookingSystem.Core.Entities.Services.ServiceItem("Procedimento Simples", 45, 200),
            new BookingSystem.Core.Entities.Services.ServiceItem("Procedimento Completo", 90, 450),
        };
        context.Services.AddRange(services);
        await context.SaveChangesAsync();

        var clients = new[]
        {
            new BookingSystem.Core.Entities.Clients.Client("João Pereira", "joao@email.com", "(11) 98888-0001"),
            new BookingSystem.Core.Entities.Clients.Client("Fernanda Lima", "fernanda@email.com", "(11) 98888-0002"),
            new BookingSystem.Core.Entities.Clients.Client("Roberto Costa", "roberto@email.com", "(11) 98888-0003"),
            new BookingSystem.Core.Entities.Clients.Client("Patrícia Alves", "patricia@email.com", "(11) 98888-0004"),
        };
        context.Clients.AddRange(clients);
        await context.SaveChangesAsync();

        var random = new Random(42);
        var statuses = new[] { BookingSystem.Core.Enums.AppointmentStatus.Scheduled, BookingSystem.Core.Enums.AppointmentStatus.Confirmed };
        for (int i = 0; i < 20; i++)
        {
            var dayOffset = random.Next(1, 30);
            var hour = random.Next(8, 17);
            var minute = random.Next(0, 2) * 30;
            var date = DateTime.UtcNow.Date.AddDays(dayOffset).AddHours(hour).AddMinutes(minute);
            var service = services[random.Next(services.Length)];
            var appt = new BookingSystem.Core.Entities.Appointments.Appointment(
                clients[random.Next(clients.Length)].Id, profs[random.Next(profs.Length)].Id,
                service.Id, date, service.DurationMinutes, $"Agendamento {i + 1}");
            appt.UpdateStatus(statuses[random.Next(statuses.Length)], null);
            context.Appointments.Add(appt);
        }
        await context.SaveChangesAsync();
    }
}
