using Microsoft.AspNetCore.SignalR;

namespace BookingSystem.API.Hubs;
public class AppointmentHub : Hub
{
    public async Task JoinDateGroup(string date) => await Groups.AddToGroupAsync(Context.ConnectionId, $"date-{date}");
    public async Task LeaveDateGroup(string date) => await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"date-{date}");
}
