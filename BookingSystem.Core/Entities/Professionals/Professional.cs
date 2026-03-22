using BookingSystem.Core.Exceptions;

namespace BookingSystem.Core.Entities.Professionals;

public class Professional
{
    public int Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Email { get; private set; } = string.Empty;
    public string Phone { get; private set; } = string.Empty;
    public string Color { get; private set; } = string.Empty;
    public bool IsActive { get; private set; } = true;
    public List<ProfessionalSchedule> Schedules { get; private set; } = [];

    private Professional() { }

    public Professional(string name, string email, string phone, string color)
    {
        Name = name;
        Email = email;
        Phone = phone;
        Color = color;
        Validar();
    }

    public void SetProperties(string name, string email, string phone, string color)
    {
        Name = name;
        Email = email;
        Phone = phone;
        Color = color;
        Validar();
    }

    public void Deactivate() => IsActive = false;

    private void Validar()
    {
        if (string.IsNullOrWhiteSpace(Name))
            throw new DomainException("Nome é obrigatório.");
    }
}
