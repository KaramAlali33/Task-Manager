namespace TaskManager.Core.Data
{
    /// <summary>
    /// Represents a row in the Oracle TASKS table.
    /// </summary>
    public class TaskItem
    {
        public int TaskId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public DateTime? DueDate { get; set; }
        public string Priority { get; set; } = "Medium";
        public string Status { get; set; } = "Pending";
    }
}
