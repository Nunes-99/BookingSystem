namespace BookingSystem.Core.DTOs.Clients;

public class ClientDTO
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}

public class ClientDetailDTO : ClientDTO
{
    public List<ClientAppointmentDTO> Appointments { get; set; } = [];
}

public class ClientAppointmentDTO
{
    public int Id { get; set; }
    public DateTime StartDateTime { get; set; }
    public string ServiceName { get; set; } = string.Empty;
    public string ProfessionalName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
}
