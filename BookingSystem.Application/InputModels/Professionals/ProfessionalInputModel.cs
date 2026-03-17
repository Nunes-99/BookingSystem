using BookingSystem.Core.Exceptions;
namespace BookingSystem.Application.InputModels.Professionals;
public class ProfessionalInputModel
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public void Validar() { if (string.IsNullOrWhiteSpace(Name)) throw new DomainException("Nome é obrigatório."); }
}
