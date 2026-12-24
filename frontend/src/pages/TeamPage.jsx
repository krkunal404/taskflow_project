import { Search, UserPlus, Users, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import { fetchProjects, updateProject } from '../services/projectService';
import { createEmployee, fetchUsers } from '../services/userService';
import { formatDate, getErrorMessage } from '../utils/formatters';

export default function TeamPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [assignProjectId, setAssignProjectId] = useState('');
  const [role, setRole] = useState('employee');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const loadDirectory = useCallback(async () => {
    try {
      const [userList, projData] = await Promise.all([
        fetchUsers(search),
        fetchProjects({ limit: 50 }),
      ]);
      setUsers(userList || []);
      setProjects(projData.projects || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load team directory.'));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadDirectory();
  }, [loadDirectory]);

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setModalError('Employee name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setModalError('Please enter a valid work email address.');
      return;
    }
    if (password.length < 6) {
      setModalError('Temporary password must be at least 6 characters.');
      return;
    }

    setModalError('');
    setSaving(true);
    try {
      const created = await createEmployee({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });

      if (assignProjectId) {
        const targetProject = projects.find((p) => p._id === assignProjectId);
        if (targetProject) {
          const existingIds = (targetProject.members || []).map((m) => m._id || m);
          await updateProject(targetProject._id, {
            members: [...new Set([...existingIds, created._id])],
          });
        }
      }

      setName('');
      setEmail('');
      setPassword('');
      setRole('employee');
      setAssignProjectId('');
      setModalOpen(false);
      await loadDirectory();
    } catch (err) {
      setModalError(getErrorMessage(err, 'Failed to add employee.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading team directory..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold text-slate-900 dark:text-white">
              Team &amp; Employees
            </h1>
            {user?.company && (
              <span className="rounded border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300">
                {user.company}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Add employees to {user?.company || 'your company'} and assign them to projects.
          </p>
        </div>

        {user?.role === 'manager' && (
          <button
            type="button"
            onClick={() => {
              setModalError('');
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 self-start rounded-md bg-blue-700 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
          >
            <UserPlus className="h-4 w-4" />
            Add Employee
          </button>
        )}
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />

      <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employees by name or email..."
            className="w-full rounded-md border border-slate-200 py-1.5 pr-3 pl-9 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
          <Users className="h-4 w-4" />
          {users.length} employee(s)
        </span>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3">Employee</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Work Email</th>
                <th className="px-5 py-3">User ID</th>
                <th className="px-5 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">
                    No employees found.
                  </td>
                </tr>
              ) : (
                users.map((emp) => (
                  <tr
                    key={emp._id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-white">
                      {emp.name}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium capitalize text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {emp.role || 'employee'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{emp.email}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {emp._id}
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 tabular-nums dark:text-slate-400">
                      {formatDate(emp.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-employee-title"
        >
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <h2
                id="add-employee-title"
                className="text-base font-semibold text-slate-900 dark:text-white"
              >
                Add Employee
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddEmployee} className="mt-5 space-y-4">
              <ErrorMessage message={modalError} onDismiss={() => setModalError('')} />

              <div>
                <label
                  htmlFor="emp-name"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Full Name
                </label>
                <input
                  id="emp-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priya Sharma"
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="emp-email"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Work Email
                </label>
                <input
                  id="emp-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@company.com"
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="emp-password"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Temporary Password
                </label>
                <input
                  id="emp-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="emp-role"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Role
                </label>
                <select
                  id="emp-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                >
                  <option value="employee">Employee (Can update &amp; submit assigned tasks)</option>
                  <option value="manager">Manager (Can assign, edit &amp; view audit logs)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="emp-project"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Assign to Project <span className="text-xs font-normal text-slate-400">(optional)</span>
                </label>
                <select
                  id="emp-project"
                  value={assignProjectId}
                  onChange={(e) => setAssignProjectId(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                >
                  <option value="">None (add to directory only)</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  {saving ? 'Adding...' : 'Add Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
