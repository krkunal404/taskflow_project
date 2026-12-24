import { History, Search, Shield } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import { fetchProjects } from '../services/projectService';
import { fetchTasks } from '../services/taskService';
import { formatDate, getErrorMessage } from '../utils/formatters';

export default function AuditLogsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = useCallback(async () => {
    try {
      const [projData, taskData] = await Promise.all([
        fetchProjects({ limit: 50 }),
        fetchTasks({
          ...(selectedProject ? { project: selectedProject } : {}),
          limit: 100,
        }),
      ]);
      setProjects(projData.projects || []);
      setTasks(taskData.tasks || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load audit logs.'));
    } finally {
      setLoading(false);
    }
  }, [selectedProject]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  if (loading) {
    return <LoadingSpinner label="Loading audit logs..." />;
  }

  const managedProjects = projects.filter((p) => {
    const ownerId = p.owner?._id || p.owner;
    return ownerId === user?._id || user?.role === 'manager';
  });

  const managedIds = new Set(managedProjects.map((p) => p._id));

  const entries = tasks
    .filter((t) => managedIds.has(t.project?._id || t.project))
    .flatMap((t) =>
      (t.activityLog || []).map((entry, idx) => ({
        id: entry._id || `${t._id}-${idx}`,
        projectName: t.project?.name || 'Project',
        taskTitle: t.title,
        action: entry.action,
        details: entry.details,
        actor: entry.performedBy?.name || 'System',
        timestamp: entry.timestamp,
      }))
    )
    .filter((entry) => {
      if (actionFilter && entry.action !== actionFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          entry.taskTitle.toLowerCase().includes(q) ||
          entry.actor.toLowerCase().includes(q) ||
          entry.details.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  const uniqueActions = [...new Set(entries.map((e) => e.action))];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold text-slate-900 dark:text-white">
              Project Audit Logs
            </h1>
            <span className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <Shield className="h-3 w-3 text-blue-700 dark:text-blue-400" />
              Manager Access
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Review tamper-proof task history across all projects you manage.
          </p>
        </div>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />

      {managedProjects.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <History className="mx-auto h-6 w-6 text-slate-400" />
          <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
            Manager or Project Owner access required
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Only Project Managers and Managers can view project task audit logs.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by task, actor, or detail..."
                className="w-full rounded-md border border-slate-200 py-1.5 pr-3 pl-9 text-sm text-slate-900 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              aria-label="Filter logs by project"
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="">All Projects</option>
              {managedProjects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>

            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              aria-label="Filter logs by action"
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              <option value="">All Actions</option>
              {uniqueActions.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs dark:divide-slate-800">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Project</th>
                    <th className="px-5 py-3">Task</th>
                    <th className="px-5 py-3">Action</th>
                    <th className="px-5 py-3">Details</th>
                    <th className="px-5 py-3">Performed By</th>
                    <th className="px-5 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {entries.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                        No audit log entries match your filter.
                      </td>
                    </tr>
                  ) : (
                    entries.map((entry) => (
                      <tr
                        key={entry.id}
                        className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-5 py-3 font-medium text-blue-700 dark:text-blue-400">
                          {entry.projectName}
                        </td>
                        <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100">
                          {entry.taskTitle}
                        </td>
                        <td className="px-5 py-3">
                          <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {entry.action}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-slate-600 dark:text-slate-400">
                          {entry.details}
                        </td>
                        <td className="px-5 py-3 font-medium text-slate-700 dark:text-slate-300">
                          {entry.actor}
                        </td>
                        <td className="px-5 py-3 text-slate-500 tabular-nums dark:text-slate-400">
                          {formatDate(entry.timestamp)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
