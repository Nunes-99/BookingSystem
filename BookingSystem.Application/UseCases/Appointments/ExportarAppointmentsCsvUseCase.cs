using System.Text;
using BookingSystem.Application.Interfaces.UseCases.Appointments;
using BookingSystem.Core.Enums;
using BookingSystem.Core.Interfaces.Database.Operations.Appointments;

namespace BookingSystem.Application.UseCases.Appointments;
public class ExportarAppointmentsCsvUseCase : IExportarAppointmentsCsvUseCase
{
    private readonly IAppointmentOperation _op;
    public ExportarAppointmentsCsvUseCase(IAppointmentOperation op) { _op = op; }
    public async Task<byte[]> Execute(DateTime? startDate, DateTime? endDate, int? professionalId, AppointmentStatus? status)
    {
        var appointments = await _op.GetForExport(startDate, endDate, professionalId, status);
        var sb = new StringBuilder();
        sb.AppendLine("Date,Time,Client,Professional,Service,Duration,Price,Status");
        foreach (var a in appointments)
        {
            var date = a.StartDateTime.ToString("yyyy-MM-dd");
            var time = a.StartDateTime.ToString("HH:mm");
            var client = EscapeCsv(a.ClientName);
            var prof = EscapeCsv(a.ProfessionalName);
            var service = EscapeCsv(a.ServiceName);
            sb.AppendLine($"{date},{time},{client},{prof},{service},{a.DurationMinutes},{a.Price},{a.Status}");
        }
        return Encoding.UTF8.GetBytes(sb.ToString());
    }
    private static string EscapeCsv(string value) => value.Contains(',') || value.Contains('"') ? $"\"{value.Replace("\"", "\"\"")}\"" : value;
}
