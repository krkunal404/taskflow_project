import { ArrowLeft, Plus, Search, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import TaskCard from '../components/TaskCard';
import TaskFormModal from '../components/TaskFormModal';
import { fetchProjectById } from '../services/projectService';
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
  updateTaskStatus,
} from '../services/taskService';
import { getErrorMessage } from '../utils/formatters';

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjectAndTasks = useCallback(async () => {
    try {
      const [proj, taskData] = await Promise.all([
        fetchProjectById(id),
        fetchTasks({
          project: id,
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(statusFilter ? { status: statusFilter } : {}),
          ...(priorityFilter ? { priority: priorityFilter } : {}),
        }),
      ]);
      setProject(proj);
      setTasks(taskData.tasks || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load project details.'));
    } finally {
      setLoading(false);
    }
  }, [id, search, statusFilter, priorityFilter]);

  useEffect(() => {
    loadProjectAndTasks();
  }, [loadProjectAndTasks]);

  const handleSaveTask = async (payload) => {
    setSaving(true);
    setModalError('');
    try {
      if (editingTask) {
        const updated = await updateTask(editingTask._id, payload);
        setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
      } else {
        const created = await createTask(payload);
        setTasks((prev) => [created, ...prev]);
      }
      setModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      setModalError(getErrorMessage(err, 'Failed to save task.'));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    try {
      const updated = await updateTaskStatus(taskId, nextStatus);
      setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update task status.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await deleteTask(taskToDelete._id);
      setTasks((prev) => prev.filter((t) => t._id !== taskToDelete._id));
      setTaskToDelete(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading project details..." />;
  }

  if (!project) {
    return (
      <div className="space-y-4">
        <ErrorMessage message={error || 'Project not found.'} />
        <Link to="/projects" className="inline-flex items-center gap-2 text-sm text-blue-600">
          <ArrowLeft className="h-4 w-4" /> Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
          </Link>
          <h1 className="mt-2 text-xl font-semibold text-slate-900">{project.name}</h1>
          <p className="mt-1 text-sm text-slate-600">
            {project.description || 'No description provided.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setModalError('');
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 self-start rounded-md bg-blue-700 px-3.5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4" />
          Add Task
        </button>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
            <Users className="h-4 w-4 text-blue-700" />
            Team Members:
          </span>
          {(project.members || []).map((member) => (
            <span
              key={member._id}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-slate-700"
            >
              {member.name}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks by title..."
            className="w-full rounded-md border border-slate-200 py-1.5 pr-3 pl-9 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
        >
          <option value="">All Statuses</option>
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Done">Done</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          aria-label="Filter by priority"
          className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
        >
          <option value="">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-700">No tasks match your current filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={(t) => {
                setEditingTask(t);
                setModalError('');
                setModalOpen(true);
              }}
              onDelete={(t) => setTaskToDelete(t)}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}

      <TaskFormModal
        isOpen={modalOpen}
        initialTask={editingTask}
        projects={[project]}
        defaultProjectId={project._id}
        loading={saving}
        error={modalError}
        onSubmit={handleSaveTask}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        title="Delete Task"
        message={`Delete "${taskToDelete?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Task"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </div>
  );
}
