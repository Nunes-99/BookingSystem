using BookingSystem.Core.Exceptions;
namespace BookingSystem.Application.InputModels.Services;
public class ServiceInputModel
{
    public string Name { get; set; } = string.Empty;
    public int DurationMinutes { get; set; }
    public decimal Price { get; set; }
    public void Validar() { if (string.IsNullOrWhiteSpace(Name)) throw new DomainException("Nome é obrigatório."); }
}
