using BookingSystem.Application.ViewModels.Appointments;
namespace BookingSystem.Application.ViewModels.Clients;
public class ClientDetailViewModel : ClientViewModel { public List<AppointmentViewModel> Appointments { get; set; } = []; }
