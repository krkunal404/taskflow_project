import api from './api';
import {
  createDemoProject,
  deleteDemoProject,
  getDemoProjectById,
  getDemoProjects,
  isDemoMode,
  updateDemoProject,
} from './demoStore';

export async function fetchProjects(params = {}) {
  if (isDemoMode()) return getDemoProjects();
  const { data } = await api.get('/projects', { params });
  return data.data;
}

export async function fetchProjectById(id) {
  if (isDemoMode()) return getDemoProjectById(id);
  const { data } = await api.get(`/projects/${id}`);
  return data.data.project;
}

export async function createProject(payload) {
  if (isDemoMode()) return createDemoProject(payload);
  const { data } = await api.post('/projects', payload);
  return data.data.project;
}

export async function updateProject(id, payload) {
  if (isDemoMode()) return updateDemoProject(id, payload);
  const { data } = await api.put(`/projects/${id}`, payload);
  return data.data.project;
}

export async function deleteProject(id) {
  if (isDemoMode()) return deleteDemoProject(id);
  const { data } = await api.delete(`/projects/${id}`);
  return data;
}
