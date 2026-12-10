using System.Data.Common;

namespace TaskManager.Core.Common
{
    /// <summary>
    /// Provides access to the underlying Oracle database connection.
    /// </summary>
    public interface IDbContext
    {
        DbConnection Connection { get; }
    }
}
