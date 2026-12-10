using System.ComponentModel.DataAnnotations;

namespace TaskManager.Core.Models
{
    public class CreateTaskRequest
    {
        [Required]
        [MaxLength(100)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? Description { get; set; }

        public DateTime? DueDate { get; set; }

        [MaxLength(20)]
        [RegularExpression("^(Low|Medium|High)$", ErrorMessage = "Priority must be 'Low', 'Medium', or 'High'.")]
        public string Priority { get; set; } = "Medium";

        [MaxLength(20)]
        [RegularExpression("^(Pending|Completed)$", ErrorMessage = "Status must be 'Pending' or 'Completed'.")]
        public string Status { get; set; } = "Pending";
    }
}
