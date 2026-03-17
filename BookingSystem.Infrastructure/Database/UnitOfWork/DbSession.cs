using System.Data; using Microsoft.Data.SqlClient; using Microsoft.Extensions.Configuration;
namespace BookingSystem.Infrastructure.Database.UnitOfWork;
public class DbSession : IDisposable
{
    public IDbConnection Connection { get; } public IDbTransaction? Transaction { get; set; }
    public DbSession(IConfiguration configuration) { Connection = new SqlConnection(configuration.GetConnectionString("DefaultConnection")); Connection.Open(); }
    public void Dispose() { Transaction?.Dispose(); Connection?.Dispose(); }
}
