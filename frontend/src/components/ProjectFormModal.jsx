import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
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
  const [memberIdsText, setMemberIdsText] = useState('');
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(initialProject?.name || '');
      setDescription(initialProject?.description || '');
      const existingIds = (initialProject?.members || [])
        .map((m) => (typeof m === 'string' ? m : m._id))
        .filter(Boolean);
      setMemberIdsText(existingIds.join(', '));
      setLocalError('');
    }
  }, [isOpen, initialProject]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setLocalError('Project name must be at least 2 characters.');
      return;
    }

    const members = memberIdsText
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);

    setLocalError('');
    onSubmit({
      name: name.trim(),
      description: description.trim(),
      members,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 id="project-modal-title" className="text-lg font-semibold text-slate-900">
            {initialProject ? 'Edit Project' : 'Create New Project'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <ErrorMessage message={localError || error} />

          <div>
            <label htmlFor="project-name" className="block text-sm font-medium text-slate-700">
              Project Name
            </label>
            <input
              id="project-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Website Redesign"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="project-description"
              className="block text-sm font-medium text-slate-700"
            >
              Description
            </label>
            <textarea
              id="project-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe the project goals..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div>
            <label htmlFor="project-members" className="block text-sm font-medium text-slate-700">
              Member User IDs <span className="text-xs font-normal text-slate-400">(optional, comma-separated)</span>
            </label>
            <input
              id="project-members"
              type="text"
              value={memberIdsText}
              onChange={(e) => setMemberIdsText(e.target.value)}
              placeholder="64f1c2..., 64f1c3..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : initialProject ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
