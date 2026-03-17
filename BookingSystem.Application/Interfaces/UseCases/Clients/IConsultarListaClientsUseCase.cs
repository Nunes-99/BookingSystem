using BookingSystem.Application.ViewModels.Clients;
using BookingSystem.Application.ViewModels.Shared;
namespace BookingSystem.Application.Interfaces.UseCases.Clients;
public interface IConsultarListaClientsUseCase { Task<PagedResultViewModel<ClientViewModel>> Execute(string? search, int page, int pageSize); }
