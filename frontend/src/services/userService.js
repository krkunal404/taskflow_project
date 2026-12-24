import api from './api';
import {
  createDemoEmployee,
  getDemoUser,
  getDemoUsers,
  isDemoMode,
  updateDemoProfile,
} from './demoStore';

export async function fetchUsers(search = '') {
  if (isDemoMode()) return getDemoUsers(search);
  const { data } = await api.get('/users', { params: search ? { search } : {} });
  return data.data.users;
}

export async function createEmployee(payload) {
  if (isDemoMode()) return createDemoEmployee(payload);
  const { data } = await api.post('/users', payload);
  return data.data.user;
}

export async function fetchProfile() {
  if (isDemoMode()) return getDemoUser();
  const { data } = await api.get('/users/profile');
  return data.data.user;
}

export async function updateProfile(payload) {
  if (isDemoMode()) return updateDemoProfile(payload);
  const { data } = await api.put('/users/profile', payload);
  return data.data.user;
}

export async function changePassword(payload) {
  if (isDemoMode()) return { success: true, message: 'Password updated in demo preview' };
  const { data } = await api.put('/users/change-password', payload);
  return data;
}
