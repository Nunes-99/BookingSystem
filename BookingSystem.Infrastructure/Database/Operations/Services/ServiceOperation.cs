using Dapper;
using BookingSystem.Core.DTOs.Services;
using BookingSystem.Core.Interfaces.Database.Operations.Services;
using BookingSystem.Infrastructure.Database.UnitOfWork;
namespace BookingSystem.Infrastructure.Database.Operations.Services;
public class ServiceOperation : IServiceOperation
{
    private readonly DbSession _s;
    public ServiceOperation(DbSession s) { _s = s; }
    public async Task<List<ServiceDTO>> GetAll()
    {
        var r = await _s.Connection.QueryAsync<ServiceDTO>("SELECT Id,Name,DurationMinutes,Price,IsActive FROM Services WHERE IsActive=1 ORDER BY Name", transaction: _s.Transaction);
        return r.ToList();
    }
    public async Task<ServiceDTO?> GetById(int id)
    {
        return await _s.Connection.QueryFirstOrDefaultAsync<ServiceDTO>("SELECT Id,Name,DurationMinutes,Price,IsActive FROM Services WHERE Id=@id", new { id }, _s.Transaction);
    }
}
