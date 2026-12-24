import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';
import DashboardCards from '../components/DashboardCards';
import KanbanColumn from '../components/KanbanColumn';
import ProtectedRoute from '../components/ProtectedRoute';
import { AuthContext } from '../context/AuthContext';
import ForgotPasswordPage from '../pages/ForgotPasswordPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';

function renderWithAuth(ui, authValue = {}, initialEntries = ['/']) {
  const defaultAuth = {
    user: null,
    token: null,
    loading: false,
    isAuthenticated: false,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    refreshUser: vi.fn(),
    setUser: vi.fn(),
    ...authValue,
  };

  return render(
    <AuthContext.Provider value={defaultAuth}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('Authentication UI & Validation', () => {
  test('LoginPage shows validation error on invalid email and calls login on valid input', async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn().mockResolvedValue({ _id: '1', name: 'Alice' });

    renderWithAuth(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<div>Dashboard View</div>} />
      </Routes>,
      { login: loginMock },
      ['/login']
    );

    await user.type(screen.getByLabelText(/email address/i), 'invalid-email');
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/valid email/i);
    expect(loginMock).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText(/email address/i));
    await user.type(screen.getByLabelText(/email address/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(loginMock).toHaveBeenCalledWith({
      email: 'alice@example.com',
      password: 'password123',
    });
  });

  test('RegisterPage validates password confirmation mismatch', async () => {
    const user = userEvent.setup();
    renderWithAuth(<RegisterPage />);

    await user.type(screen.getByLabelText(/full name/i), 'Alice Morgan');
    await user.type(screen.getByLabelText(/company \/ organization/i), 'Acme Corp');
    await user.type(screen.getByLabelText(/email address/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'password123');
    await user.type(screen.getByLabelText(/confirm password/i), 'different123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/passwords do not match/i);
  });

  test('LoginPage renders Forgot Password link and Google Sign-In button', () => {
    renderWithAuth(<LoginPage />);
    expect(screen.getByRole('link', { name: /forgot password/i })).toHaveAttribute(
      'href',
      '/forgot-password'
    );
    expect(screen.getByRole('button', { name: /continue with google/i })).toBeInTheDocument();
  });

  test('ForgotPasswordPage validates email before submitting', async () => {
    const user = userEvent.setup();
    renderWithAuth(<ForgotPasswordPage />);

    await user.type(screen.getByLabelText(/work email/i), 'bad-email');
    await user.click(screen.getByRole('button', { name: /send reset link/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/valid email/i);
  });
});

describe('ProtectedRoute', () => {
  test('redirects unauthenticated users to /login', () => {
    renderWithAuth(
      <Routes>
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<div>Secret Dashboard</div>} />
        </Route>
      </Routes>,
      { isAuthenticated: false },
      ['/dashboard']
    );

    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });

  test('renders protected outlet when authenticated', () => {
    renderWithAuth(
      <Routes>
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<div>Secret Dashboard</div>} />
        </Route>
      </Routes>,
      { isAuthenticated: true, user: { _id: '1', name: 'Alice' }, token: 'abc' },
      ['/dashboard']
    );

    expect(screen.getByText('Secret Dashboard')).toBeInTheDocument();
  });
});

describe('DashboardCards & KanbanColumn', () => {
  test('DashboardCards renders all five metrics', () => {
    render(
      <DashboardCards
        stats={{
          totalProjects: 3,
          totalTasks: 12,
          todoTasks: 4,
          inProgressTasks: 5,
          completedTasks: 3,
        }}
      />
    );

    expect(screen.getByText('Total Projects')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  test('KanbanColumn renders tasks and triggers onStatusChange', async () => {
    const user = userEvent.setup();
    const onStatusChange = vi.fn();

    render(
      <KanbanColumn
        status="To Do"
        tasks={[
          {
            _id: 't1',
            title: 'Build Kanban UI',
            description: 'Create columns',
            status: 'To Do',
            priority: 'High',
            dueDate: null,
            assignedTo: { name: 'Alice' },
          },
        ]}
        onStatusChange={onStatusChange}
      />
    );

    expect(screen.getByText('Build Kanban UI')).toBeInTheDocument();
    const select = screen.getByLabelText(/change status for build kanban ui/i);
    await user.selectOptions(select, 'Done');
    expect(onStatusChange).toHaveBeenCalledWith('t1', 'Done');
  });
});
