using BookingSystem.Core.Exceptions;

namespace BookingSystem.Application.InputModels.Auth;

public class RegisterInputModel
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;

    public void Validar()
    {
        if (string.IsNullOrWhiteSpace(Name))
            throw new DomainException("Nome é obrigatório.");
        if (string.IsNullOrWhiteSpace(Email))
            throw new DomainException("Email é obrigatório.");
        if (string.IsNullOrWhiteSpace(Password) || Password.Length < 6)
            throw new DomainException("Senha deve ter pelo menos 6 caracteres.");
    }
}
