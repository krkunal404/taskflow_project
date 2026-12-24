import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchUsers } from '../services/userService';
import ErrorMessage from './ErrorMessage';

export default function ProjectFormModal({
  isOpen,
  initialProject = null,
  loading = false,
  error = '',
  onSubmit,
  onClose,
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(initialProject?.name || '');
      setDescription(initialProject?.description || '');
      const existingIds = (initialProject?.members || [])
        .map((m) => (typeof m === 'string' ? m : m._id))
        .filter(Boolean);
      setSelectedMembers(existingIds);
      setLocalError('');

      fetchUsers()
        .then((list) => setEmployees(list || []))
        .catch(() => setEmployees([]));
    }
  }, [isOpen, initialProject]);

  if (!isOpen) return null;

  const toggleMember = (userId) => {
    setSelectedMembers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setLocalError('Project name must be at least 2 characters.');
      return;
    }

    setLocalError('');
    onSubmit({
      name: name.trim(),
      description: description.trim(),
      members: selectedMembers,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <h2 id="project-modal-title" className="text-base font-semibold text-slate-900 dark:text-white">
            {initialProject ? 'Edit Project' : 'Create New Project'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <ErrorMessage message={localError || error} />

          <div>
            <label htmlFor="project-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Project Name
            </label>
            <input
              id="project-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Website Redesign"
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="project-description"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Description
            </label>
            <textarea
              id="project-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe the project goals..."
              className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <p className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Assign Employees <span className="text-xs font-normal text-slate-400">(select team members)</span>
            </p>
            <div className="mt-1.5 max-h-40 space-y-1.5 overflow-y-auto rounded-md border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-950">
              {employees.length === 0 ? (
                <p className="text-xs text-slate-500">No employees loaded.</p>
              ) : (
                employees.map((emp) => (
                  <label
                    key={emp._id}
                    className="flex cursor-pointer items-center justify-between rounded px-2 py-1.5 text-sm hover:bg-white dark:hover:bg-slate-900"
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={selectedMembers.includes(emp._id)}
                        onChange={() => toggleMember(emp._id)}
                        className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
                      />
                      <span className="font-medium text-slate-800 dark:text-slate-200">{emp.name}</span>
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{emp.email}</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
            >
              {loading ? 'Saving...' : initialProject ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
