using Dapper;
using BookingSystem.Core.DTOs.Clients;
using BookingSystem.Core.DTOs.Shared;
using BookingSystem.Core.Interfaces.Database.Operations.Clients;
using BookingSystem.Infrastructure.Database.UnitOfWork;
namespace BookingSystem.Infrastructure.Database.Operations.Clients;
public class ClientOperation : IClientOperation
{
    private readonly DbSession _s;
    public ClientOperation(DbSession s) { _s = s; }
    public async Task<PagedResultDTO<ClientDTO>> GetAll(string? search, int page, int pageSize)
    {
        var where = "WHERE 1=1";
        if (!string.IsNullOrWhiteSpace(search)) where += " AND (Name LIKE @search OR Email LIKE @search)";
        var count = await _s.Connection.ExecuteScalarAsync<int>($"SELECT COUNT(*) FROM Clients {where}", new { search = $"%{search}%" }, _s.Transaction);
        var totalPages = (int)Math.Ceiling((double)count / pageSize);
        var sql = $"SELECT Id, Name, Email, Phone, IsActive FROM Clients {where} ORDER BY Name OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY";
        var items = await _s.Connection.QueryAsync<ClientDTO>(sql, new { search = $"%{search}%", offset = (page-1)*pageSize, pageSize }, _s.Transaction);
        return new PagedResultDTO<ClientDTO> { Items = items.ToList(), TotalCount = count, CurrentPage = page, TotalPages = totalPages };
    }
    public async Task<ClientDetailDTO?> GetById(int id)
    {
        var client = await _s.Connection.QueryFirstOrDefaultAsync<ClientDetailDTO>("SELECT Id,Name,Email,Phone,IsActive FROM Clients WHERE Id=@id", new{id}, _s.Transaction);
        if (client == null) return null;
        var appts = await _s.Connection.QueryAsync<ClientAppointmentDTO>(@"SELECT a.Id,a.StartDateTime,s.Name AS ServiceName,p.Name AS ProfessionalName,a.Status FROM Appointments a INNER JOIN Services s ON s.Id=a.ServiceId INNER JOIN Professionals p ON p.Id=a.ProfessionalId WHERE a.ClientId=@id ORDER BY a.StartDateTime DESC", new{id}, _s.Transaction);
        client.Appointments = appts.ToList();
        return client;
    }
}
