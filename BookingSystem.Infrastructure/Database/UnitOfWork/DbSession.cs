using System.Data; using Microsoft.Data.Sqlite; using Microsoft.Extensions.Configuration;
namespace BookingSystem.Infrastructure.Database.UnitOfWork;
public class DbSession : IDisposable
{
    public IDbConnection Connection { get; } public IDbTransaction? Transaction { get; set; }
    public DbSession(IConfiguration configuration) { Connection = new SqliteConnection(configuration.GetConnectionString("DefaultConnection")); Connection.Open(); }
    public void Dispose() { Transaction?.Dispose(); Connection?.Dispose(); }
}
