using System.Data;
using System.Data.Common;
using Dapper;
using Microsoft.Extensions.Configuration;
using Oracle.ManagedDataAccess.Client;
using TaskManager.Core.Common;

namespace TaskManager.Infra.Common
{
    /// <summary>
    /// Scoped Oracle database context backed by Oracle.ManagedDataAccess.Client.
    /// </summary>
    public class DbContext : IDbContext, IDisposable, IAsyncDisposable
    {
        static DbContext()
        {
            // Maps Oracle UPPER_SNAKE_CASE columns (TASK_ID, DUE_DATE) to C# PascalCase properties.
            DefaultTypeMap.MatchNamesWithUnderscores = true;
        }

        private readonly IConfiguration _configuration;
        private OracleConnection? _connection;

        public DbContext(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public DbConnection Connection
        {
            get
            {
                if (_connection == null)
                {
                    var connectionString = _configuration.GetConnectionString("DBConnectionString");
                    if (string.IsNullOrWhiteSpace(connectionString))
                    {
                        throw new InvalidOperationException("Connection string 'DBConnectionString' is not configured.");
                    }

                    _connection = new OracleConnection(connectionString);
                }

                if (_connection.State != ConnectionState.Open)
                {
                    _connection.Open();
                }

                return _connection;
            }
        }

        public void Dispose()
        {
            _connection?.Dispose();
            _connection = null;
        }

        public async ValueTask DisposeAsync()
        {
            if (_connection != null)
            {
                await _connection.DisposeAsync();
                _connection = null;
            }
        }
    }
}
