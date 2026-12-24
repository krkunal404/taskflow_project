import { ArrowLeft, History, Plus, Search, Shield, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import TaskCard from '../components/TaskCard';
import TaskFormModal from '../components/TaskFormModal';
import WorkloadReport from '../components/WorkloadReport';
import useAuth from '../hooks/useAuth';
import { fetchProjectById, updateProject } from '../services/projectService';
import { fetchUsers } from '../services/userService';
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
  updateTaskStatus,
} from '../services/taskService';
import { formatDate, getErrorMessage } from '../utils/formatters';

export default function ProjectDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [companyEmployees, setCompanyEmployees] = useState([]);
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
      const [proj, taskData, empList] = await Promise.all([
        fetchProjectById(id),
        fetchTasks({
          project: id,
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(statusFilter ? { status: statusFilter } : {}),
          ...(priorityFilter ? { priority: priorityFilter } : {}),
        }),
        fetchUsers().catch(() => []),
      ]);
      setProject(proj);
      setTasks(taskData.tasks || []);
      setCompanyEmployees(empList || []);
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

  const handleReassignTask = async (taskId, helperId) => {
    try {
      const updated = await updateTask(taskId, { assignedTo: helperId });
      setTasks((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to reassign task.'));
    }
  };

  const handleAddMemberAndAssign = async (helperId, taskId) => {
    try {
      const existingIds = (project.members || []).map((m) => m._id || m);
      const updatedProject = await updateProject(project._id, {
        members: [...new Set([...existingIds, helperId])],
      });
      setProject(updatedProject);
      const updatedTask = await updateTask(taskId, { assignedTo: helperId });
      setTasks((prev) => prev.map((t) => (t._id === updatedTask._id ? updatedTask : t)));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to add helper to project.'));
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

  const ownerId = project.owner?._id || project.owner;
  const canManage = ownerId === user?._id || user?.role === 'manager';

  const auditEntries = canManage
    ? tasks
        .flatMap((t) =>
          (t.activityLog || []).map((entry, idx) => ({
            id: entry._id || `${t._id}-${idx}`,
            taskTitle: t.title,
            action: entry.action,
            details: entry.details,
            actor: entry.performedBy?.name || 'System',
            timestamp: entry.timestamp,
          }))
        )
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-700 dark:text-slate-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold text-slate-900 dark:text-white">{project.name}</h1>
            <span className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <Shield className="h-3 w-3 text-blue-700 dark:text-blue-400" />
              {canManage ? 'Project Manager Access' : 'Employee Access (Status Only)'}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {project.description || 'No description provided.'}
          </p>
        </div>

        {canManage && (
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
        )}
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />

      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
            <Users className="h-4 w-4 text-blue-700 dark:text-blue-400" />
            Team Members:
          </span>
          {(project.members || []).map((member) => (
            <span
              key={member._id}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {member.name}
            </span>
          ))}
        </div>
      </div>

      <WorkloadReport
        project={project}
        tasks={tasks}
        companyEmployees={companyEmployees}
        canManage={canManage}
        onReassignTask={handleReassignTask}
        onAddMemberAndAssign={handleAddMemberAndAssign}
      />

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
              onEdit={
                canManage
                  ? (t) => {
                      setEditingTask(t);
                      setModalError('');
                      setModalOpen(true);
                    }
                  : undefined
              }
              onDelete={canManage ? (t) => setTaskToDelete(t) : undefined}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}

      {canManage && (
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <History className="h-4 w-4 text-blue-700 dark:text-blue-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Project Task Audit Log
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tamper-proof history visible only to Project Managers &amp; Managers.
              </p>
            </div>
          </div>

          {auditEntries.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">No task activity recorded yet.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-left text-xs dark:divide-slate-800">
                <thead className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-2 pr-4">Task</th>
                    <th className="py-2 pr-4">Action</th>
                    <th className="py-2 pr-4">Details</th>
                    <th className="py-2 pr-4">Performed By</th>
                    <th className="py-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {auditEntries.map((entry) => (
                    <tr key={entry.id}>
                      <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100">
                        {entry.taskTitle}
                      </td>
                      <td className="py-2.5 pr-4">
                        <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {entry.action}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">
                        {entry.details}
                      </td>
                      <td className="py-2.5 pr-4 font-medium text-slate-700 dark:text-slate-300">
                        {entry.actor}
                      </td>
                      <td className="py-2.5 text-slate-500 tabular-nums dark:text-slate-400">
                        {formatDate(entry.timestamp)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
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
