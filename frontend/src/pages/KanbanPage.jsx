import { Plus, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import ConfirmDialog from '../components/ConfirmDialog';
import ErrorMessage from '../components/ErrorMessage';
import KanbanColumn from '../components/KanbanColumn';
import LoadingSpinner from '../components/LoadingSpinner';
import TaskFormModal from '../components/TaskFormModal';
import { fetchProjects } from '../services/projectService';
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
  updateTaskStatus,
} from '../services/taskService';
import { getErrorMessage } from '../utils/formatters';

const COLUMNS = ['To Do', 'In Progress', 'Done'];
const STATUS_ORDER = { 'To Do': 0, 'In Progress': 1, Done: 2 };

export default function KanbanPage() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedProject, setSelectedProject] = useState('');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadBoard = useCallback(async () => {
    try {
      const [projData, taskData] = await Promise.all([
        fetchProjects({ limit: 50 }),
        fetchTasks({
          ...(selectedProject ? { project: selectedProject } : {}),
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(priorityFilter ? { priority: priorityFilter } : {}),
          ...(assigneeFilter ? { assignedTo: assigneeFilter } : {}),
          sortBy,
          order,
          limit: 100,
        }),
      ]);
      setProjects(projData.projects || []);
      setTasks(taskData.tasks || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load Kanban board.'));
    } finally {
      setLoading(false);
    }
  }, [selectedProject, search, priorityFilter, assigneeFilter, sortBy, order]);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  const uniqueAssignees = [];
  const seenAssignees = new Set();
  for (const project of projects) {
    for (const member of project.members || []) {
      if (member?._id && !seenAssignees.has(member._id)) {
        seenAssignees.add(member._id);
        uniqueAssignees.push(member);
      }
    }
  }

  const handleStatusChange = async (taskId, nextStatus) => {
    const currentTask = tasks.find((t) => t._id === taskId);
    if (currentTask && (STATUS_ORDER[nextStatus] ?? 0) < (STATUS_ORDER[currentTask.status] ?? 0)) {
      setError(`Tasks cannot move backward from "${currentTask.status}" to "${nextStatus}".`);
      return;
    }

    const previous = tasks;
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, status: nextStatus } : t))
    );

    try {
      const updated = await updateTaskStatus(taskId, nextStatus);
      setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } catch (err) {
      setTasks(previous);
      setError(getErrorMessage(err, 'Failed to update task status.'));
    }
  };

  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('text/plain', task._id);
  };

  const handleDropTask = (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    const dragged = tasks.find((t) => t._id === taskId);
    if (!dragged || dragged.status === targetStatus) return;

    if ((STATUS_ORDER[targetStatus] ?? 0) < (STATUS_ORDER[dragged.status] ?? 0)) {
      setError(`Tasks cannot move backward from "${dragged.status}" to "${targetStatus}".`);
      return;
    }

    handleStatusChange(taskId, targetStatus);
  };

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
    return <LoadingSpinner label="Loading Kanban board..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Kanban Board</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Drag cards or use the status selector to move tasks across stages.
          </p>
        </div>

        <button
          type="button"
          disabled={projects.length === 0}
          onClick={() => {
            setEditingTask(null);
            setModalError('');
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 self-start rounded-md bg-blue-700 px-3.5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          New Task
        </button>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />

      <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full rounded-md border border-slate-200 py-1.5 pr-3 pl-9 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          aria-label="Filter by project"
          className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          aria-label="Filter by priority"
          className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
        >
          <option value="">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <select
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          aria-label="Filter by assignee"
          className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
        >
          <option value="">All Assignees</option>
          {uniqueAssignees.map((m) => (
            <option key={m._id} value={m._id}>
              {m.name}
            </option>
          ))}
        </select>

        <select
          value={`${sortBy}:${order}`}
          onChange={(e) => {
            const [field, dir] = e.target.value.split(':');
            setSortBy(field);
            setOrder(dir);
          }}
          aria-label="Sort tasks"
          className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
        >
          <option value="createdAt:desc">Newest Created</option>
          <option value="createdAt:asc">Oldest Created</option>
          <option value="dueDate:asc">Due Date (Soonest)</option>
          <option value="dueDate:desc">Due Date (Latest)</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {COLUMNS.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasks.filter((t) => t.status === status)}
            onEditTask={(t) => {
              setEditingTask(t);
              setModalError('');
              setModalOpen(true);
            }}
            onDeleteTask={(t) => setTaskToDelete(t)}
            onStatusChange={handleStatusChange}
            onDragStart={handleDragStart}
            onDropTask={handleDropTask}
          />
        ))}
      </div>

      <TaskFormModal
        isOpen={modalOpen}
        initialTask={editingTask}
        projects={projects}
        defaultProjectId={selectedProject || projects[0]?._id || ''}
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
