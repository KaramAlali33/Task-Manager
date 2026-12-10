using TaskManager.Core.Data;
using TaskManager.Core.Models;
using TaskManager.Core.Repositories;
using TaskManager.Core.Services;

namespace TaskManager.Infra.Services
{
    public class TaskService : ITaskService
    {
        private readonly ITaskRepository _taskRepository;

        public TaskService(ITaskRepository taskRepository)
        {
            _taskRepository = taskRepository;
        }

        public Task<IEnumerable<TaskItem>> GetAllTasksAsync()
        {
            return _taskRepository.GetAllAsync();
        }

        public Task<TaskItem?> GetTaskByIdAsync(int taskId)
        {
            return _taskRepository.GetByIdAsync(taskId);
        }

        public Task<TaskItem> CreateTaskAsync(CreateTaskRequest request)
        {
            var task = new TaskItem
            {
                Title = request.Title.Trim(),
                Description = request.Description,
                DueDate = request.DueDate,
                Priority = string.IsNullOrWhiteSpace(request.Priority) ? "Medium" : request.Priority.Trim(),
                Status = string.IsNullOrWhiteSpace(request.Status) ? "Pending" : request.Status.Trim()
            };

            return _taskRepository.CreateAsync(task);
        }

        public async Task<TaskItem?> UpdateTaskAsync(int taskId, UpdateTaskRequest request)
        {
            var task = new TaskItem
            {
                TaskId = taskId,
                Title = request.Title.Trim(),
                Description = request.Description,
                DueDate = request.DueDate,
                Priority = request.Priority.Trim(),
                Status = request.Status.Trim()
            };

            var updated = await _taskRepository.UpdateAsync(task);
            return updated ? task : null;
        }

        public Task<bool> DeleteTaskAsync(int taskId)
        {
            return _taskRepository.DeleteAsync(taskId);
        }
    }
}
