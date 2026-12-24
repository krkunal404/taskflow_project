import api from './api';
import {
  createDemoTask,
  deleteDemoTask,
  getDemoTasks,
  isDemoMode,
  updateDemoTask,
} from './demoStore';

export async function fetchTasks(params = {}) {
  if (isDemoMode()) return getDemoTasks(params);
  const { data } = await api.get('/tasks', { params });
  return data.data;
}

export async function fetchTaskById(id) {
  if (isDemoMode()) {
    return getDemoTasks().tasks.find((t) => t._id === id) || null;
  }
  const { data } = await api.get(`/tasks/${id}`);
  return data.data.task;
}

export async function createTask(payload) {
  if (isDemoMode()) return createDemoTask(payload);
  const { data } = await api.post('/tasks', payload);
  return data.data.task;
}

export async function updateTask(id, payload) {
  if (isDemoMode()) return updateDemoTask(id, payload);
  const { data } = await api.put(`/tasks/${id}`, payload);
  return data.data.task;
}

export async function updateTaskStatus(id, status) {
  if (isDemoMode()) return updateDemoTask(id, { status });
  const { data } = await api.patch(`/tasks/${id}/status`, { status });
  return data.data.task;
}

export async function deleteTask(id) {
  if (isDemoMode()) return deleteDemoTask(id);
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
}
