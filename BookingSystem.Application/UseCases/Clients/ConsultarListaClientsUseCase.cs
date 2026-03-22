using BookingSystem.Application.Interfaces.UseCases.Clients;
using BookingSystem.Application.ViewModels.Clients;
using BookingSystem.Application.ViewModels.Shared;
using BookingSystem.Core.Interfaces.Database.Operations.Clients;

namespace BookingSystem.Application.UseCases.Clients;
public class ConsultarListaClientsUseCase : IConsultarListaClientsUseCase
{
    private readonly IClientOperation _op;
    public ConsultarListaClientsUseCase(IClientOperation op) { _op = op; }
    public async Task<PagedResultViewModel<ClientViewModel>> Execute(string? search, int page, int pageSize)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);
        var r = await _op.GetAll(search, page, pageSize);
        return new PagedResultViewModel<ClientViewModel> { Items = r.Items.Select(c => new ClientViewModel { Id=c.Id, Name=c.Name, Email=c.Email, Phone=c.Phone, IsActive=c.IsActive }).ToList(), TotalCount=r.TotalCount, CurrentPage=r.CurrentPage, TotalPages=r.TotalPages };
    }
}
