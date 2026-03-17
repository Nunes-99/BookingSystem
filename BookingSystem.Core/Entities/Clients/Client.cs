using BookingSystem.Core.Exceptions;

namespace BookingSystem.Core.Entities.Clients;

public class Client
{
    public int Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Email { get; private set; } = string.Empty;
    public string Phone { get; private set; } = string.Empty;
    public bool IsActive { get; private set; } = true;

    private Client() { }

    public Client(string name, string email, string phone)
    {
        Name = name;
        Email = email;
        Phone = phone;
        Validar();
    }

    public void SetProperties(string name, string email, string phone)
    {
        Name = name;
        Email = email;
        Phone = phone;
        Validar();
    }

    public void Deactivate() => IsActive = false;

    private void Validar()
    {
        if (string.IsNullOrWhiteSpace(Name))
            throw new DomainException("Nome é obrigatório.");
    }
}
