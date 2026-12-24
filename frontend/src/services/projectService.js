import api from './api';

export async function fetchProjects(params = {}) {
  const { data } = await api.get('/projects', { params });
  return data.data;
}

export async function fetchProjectById(id) {
  const { data } = await api.get(`/projects/${id}`);
  return data.data.project;
}

export async function createProject(payload) {
  const { data } = await api.post('/projects', payload);
  return data.data.project;
}

export async function updateProject(id, payload) {
  const { data } = await api.put(`/projects/${id}`, payload);
  return data.data.project;
}

export async function deleteProject(id) {
  const { data } = await api.delete(`/projects/${id}`);
  return data;
}
