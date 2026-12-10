using System.Data;
using Dapper;
using Oracle.ManagedDataAccess.Client;
using TaskManager.Core.Common;
using TaskManager.Core.Data;
using TaskManager.Core.Repositories;
using TaskManager.Infra.Common;

namespace TaskManager.Infra.Repositories
{
    /// <summary>
    /// Oracle stored-procedure repository backed by TASK_PACKAGE.
    /// </summary>
    public class TaskRepository : ITaskRepository
    {
        private const int TaskNotFoundOracleError = 20001;
        private readonly IDbContext _dbContext;

        public TaskRepository(IDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<IEnumerable<TaskItem>> GetAllAsync()
        {
            var parameters = new OracleDynamicParameters();
            parameters.AddRefCursor("p_cursor");

            return await _dbContext.Connection.QueryAsync<TaskItem>(
                "TASK_PACKAGE.GET_ALL_TASKS",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<TaskItem?> GetByIdAsync(int taskId)
        {
            var parameters = new OracleDynamicParameters();
            parameters.Add("p_task_id", OracleDbType.Int32, ParameterDirection.Input, taskId);
            parameters.AddRefCursor("p_cursor");

            return await _dbContext.Connection.QueryFirstOrDefaultAsync<TaskItem>(
                "TASK_PACKAGE.GET_TASK_BY_ID",
                parameters,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<TaskItem> CreateAsync(TaskItem task)
        {
            var parameters = new OracleDynamicParameters();
            parameters.Add("p_title", OracleDbType.Varchar2, ParameterDirection.Input, task.Title, 100);
            parameters.Add("p_description", OracleDbType.Varchar2, ParameterDirection.Input, task.Description, 500);
            parameters.Add("p_due_date", OracleDbType.Date, ParameterDirection.Input, task.DueDate);
            parameters.Add("p_priority", OracleDbType.Varchar2, ParameterDirection.Input, task.Priority, 20);
            parameters.Add("p_status", OracleDbType.Varchar2, ParameterDirection.Input, task.Status, 20);
            parameters.Add("p_task_id", OracleDbType.Decimal, ParameterDirection.Output);

            await _dbContext.Connection.ExecuteAsync(
                "TASK_PACKAGE.ADD_TASK",
                parameters,
                commandType: CommandType.StoredProcedure);

            task.TaskId = parameters.Get<int>("p_task_id");
            return task;
        }

        public async Task<bool> UpdateAsync(TaskItem task)
        {
            var parameters = new OracleDynamicParameters();
            parameters.Add("p_task_id", OracleDbType.Int32, ParameterDirection.Input, task.TaskId);
            parameters.Add("p_title", OracleDbType.Varchar2, ParameterDirection.Input, task.Title, 100);
            parameters.Add("p_description", OracleDbType.Varchar2, ParameterDirection.Input, task.Description, 500);
            parameters.Add("p_due_date", OracleDbType.Date, ParameterDirection.Input, task.DueDate);
            parameters.Add("p_priority", OracleDbType.Varchar2, ParameterDirection.Input, task.Priority, 20);
            parameters.Add("p_status", OracleDbType.Varchar2, ParameterDirection.Input, task.Status, 20);

            try
            {
                await _dbContext.Connection.ExecuteAsync(
                    "TASK_PACKAGE.UPDATE_TASK",
                    parameters,
                    commandType: CommandType.StoredProcedure);
                return true;
            }
            catch (OracleException ex) when (ex.Number == TaskNotFoundOracleError)
            {
                return false;
            }
        }

        public async Task<bool> DeleteAsync(int taskId)
        {
            var parameters = new OracleDynamicParameters();
            parameters.Add("p_task_id", OracleDbType.Int32, ParameterDirection.Input, taskId);

            try
            {
                await _dbContext.Connection.ExecuteAsync(
                    "TASK_PACKAGE.DELETE_TASK",
                    parameters,
                    commandType: CommandType.StoredProcedure);
                return true;
            }
            catch (OracleException ex) when (ex.Number == TaskNotFoundOracleError)
            {
                return false;
            }
        }
    }
}
