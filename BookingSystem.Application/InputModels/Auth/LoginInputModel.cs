using BookingSystem.Core.Exceptions;

namespace BookingSystem.Application.InputModels.Auth;

public class LoginInputModel
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;

    public void Validar()
    {
        if (string.IsNullOrWhiteSpace(Email))
            throw new DomainException("Email é obrigatório.");
        if (string.IsNullOrWhiteSpace(Password))
            throw new DomainException("Senha é obrigatória.");
    }
}
