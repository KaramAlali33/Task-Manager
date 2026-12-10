using System.Data;
using Dapper;
using Oracle.ManagedDataAccess.Client;
using Oracle.ManagedDataAccess.Types;

namespace TaskManager.Infra.Common
{
    /// <summary>
    /// Dapper dynamic parameters implementation with full OracleDbType, REF CURSOR, and OUT parameter support.
    /// </summary>
    public class OracleDynamicParameters : SqlMapper.IDynamicParameters
    {
        private readonly List<OracleParameter> _oracleParameters = new();

        public void Add(
            string name,
            OracleDbType oracleDbType,
            ParameterDirection direction = ParameterDirection.Input,
            object? value = null,
            int? size = null)
        {
            var parameter = new OracleParameter(name, oracleDbType, direction);

            if (direction is ParameterDirection.Input or ParameterDirection.InputOutput)
            {
                parameter.Value = value ?? DBNull.Value;
            }

            if (size.HasValue)
            {
                parameter.Size = size.Value;
            }

            _oracleParameters.Add(parameter);
        }

        public void AddRefCursor(string name = "p_cursor")
        {
            Add(name, OracleDbType.RefCursor, ParameterDirection.Output);
        }

        public T Get<T>(string name)
        {
            var parameter = _oracleParameters.FirstOrDefault(p =>
                string.Equals(p.ParameterName, name, StringComparison.OrdinalIgnoreCase))
                ?? throw new ArgumentException($"Oracle parameter '{name}' was not found.", nameof(name));

            var rawValue = parameter.Value;
            if (rawValue is null || rawValue is DBNull)
            {
                return default!;
            }

            if (rawValue is OracleDecimal oracleDecimal)
            {
                if (oracleDecimal.IsNull)
                {
                    return default!;
                }

                var targetType = Nullable.GetUnderlyingType(typeof(T)) ?? typeof(T);
                return (T)Convert.ChangeType(oracleDecimal.Value, targetType);
            }

            if (rawValue is OracleString oracleString)
            {
                if (oracleString.IsNull)
                {
                    return default!;
                }

                return (T)(object)oracleString.Value;
            }

            if (rawValue is OracleDate oracleDate)
            {
                if (oracleDate.IsNull)
                {
                    return default!;
                }

                return (T)(object)oracleDate.Value;
            }

            var underlying = Nullable.GetUnderlyingType(typeof(T)) ?? typeof(T);
            return (T)Convert.ChangeType(rawValue, underlying);
        }

        public void AddParameters(IDbCommand command, SqlMapper.Identity identity)
        {
            if (command is not OracleCommand oracleCommand)
            {
                throw new InvalidOperationException("OracleDynamicParameters can only be used with OracleCommand.");
            }

            oracleCommand.BindByName = true;
            oracleCommand.Parameters.AddRange(_oracleParameters.ToArray());
        }
    }
}
