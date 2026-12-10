import {
  CreateTaskRequest,
  TaskItem,
  UpdateTaskRequest,
} from '../types/task';
import { apiClient } from './apiClient';

export async function getTasks(): Promise<TaskItem[]> {
  const response = await apiClient.get<TaskItem[]>('/tasks');
  return response.data;
}

export async function getTaskById(taskId: number): Promise<TaskItem> {
  const response = await apiClient.get<TaskItem>(`/tasks/${taskId}`);
  return response.data;
}

export async function createTask(
  payload: CreateTaskRequest,
): Promise<TaskItem> {
  const response = await apiClient.post<TaskItem>('/tasks', payload);
  return response.data;
}

export async function updateTask(
  taskId: number,
  payload: UpdateTaskRequest,
): Promise<TaskItem> {
  const response = await apiClient.put<TaskItem>(`/tasks/${taskId}`, payload);
  return response.data;
}

export async function deleteTask(taskId: number): Promise<void> {
  await apiClient.delete(`/tasks/${taskId}`);
}
