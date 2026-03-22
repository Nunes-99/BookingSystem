using BookingSystem.Core.Exceptions;

namespace BookingSystem.Core.Entities.Services;

public class ServiceItem
{
    public int Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public int DurationMinutes { get; private set; }
    public decimal Price { get; private set; }
    public bool IsActive { get; private set; } = true;

    private ServiceItem() { }

    public ServiceItem(string name, int durationMinutes, decimal price)
    {
        Name = name;
        DurationMinutes = durationMinutes;
        Price = price;
        Validar();
    }

    public void SetProperties(string name, int durationMinutes, decimal price)
    {
        Name = name;
        DurationMinutes = durationMinutes;
        Price = price;
        Validar();
    }

    public void Deactivate() => IsActive = false;

    private void Validar()
    {
        if (DurationMinutes < 15 || DurationMinutes > 480)
            throw new DomainException("Duração deve ser entre 15 e 480 minutos.");
        if (Price <= 0)
            throw new DomainException("Preço deve ser maior que zero.");
    }
}
