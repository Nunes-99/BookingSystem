using BookingSystem.Core.Exceptions;

namespace BookingSystem.Application.InputModels.Auth;

public class RefreshTokenInputModel
{
    public string RefreshToken { get; set; } = string.Empty;

    public void Validar()
    {
        if (string.IsNullOrWhiteSpace(RefreshToken))
            throw new DomainException("Refresh token é obrigatório.");
    }
}
