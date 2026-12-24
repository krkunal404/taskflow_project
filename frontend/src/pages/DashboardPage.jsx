import { ArrowRight, CalendarClock, FolderKanban, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardCards from '../components/DashboardCards';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import useAuth from '../hooks/useAuth';
import { fetchProjects } from '../services/projectService';
import { fetchTasks } from '../services/taskService';
import { formatDate, getErrorMessage } from '../utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        const [projData, taskData] = await Promise.all([
          fetchProjects({ limit: 50 }),
          fetchTasks({ limit: 100 }),
        ]);
        if (!active) return;
        setProjects(projData.projects || []);
        setTasks(taskData.tasks || []);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Failed to load dashboard data.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard..." />;
  }

  const completedTasks = tasks.filter((t) => t.status === 'Done').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const todoTasks = tasks.filter((t) => t.status === 'To Do').length;
  const completionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const upcomingDeadlines = tasks
    .filter((t) => t.dueDate && t.status !== 'Done')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  const recentProjects = projects.slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Overview of active projects, task status, and upcoming deadlines.
          </p>
        </div>

        <Link
          to="/projects"
          className="inline-flex items-center gap-2 self-start rounded-md bg-blue-700 px-3.5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4" />
          Manage Projects
        </Link>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError('')} />

      <DashboardCards
        stats={{
          totalProjects: projects.length,
          totalTasks: tasks.length,
          todoTasks,
          inProgressTasks,
          completedTasks,
        }}
      />

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Overall Completion</h2>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {completedTasks} of {tasks.length} tasks completed across workspace
            </p>
          </div>
          <span className="text-base font-semibold text-blue-700 tabular-nums dark:text-blue-400">
            {completionRate}%
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-blue-700 transition-all duration-200"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <FolderKanban className="h-4 w-4 text-slate-600 dark:text-slate-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Recent Projects</h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentProjects.length === 0 ? (
            <p className="mt-5 text-sm text-slate-500">
              No projects yet. Create your first project to get started.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentProjects.map((project) => (
                <li key={project._id} className="flex items-center justify-between py-3">
                  <div>
                    <Link
                      to={`/projects/${project._id}`}
                      className="text-sm font-medium text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400"
                    >
                      {project.name}
                    </Link>
                    <p className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                      {project.members?.length || 1} member(s)
                    </p>
                  </div>
                  <Link
                    to={`/projects/${project._id}`}
                    className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Open
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-4 w-4 text-slate-600 dark:text-slate-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Upcoming Deadlines</h2>
            </div>
            <Link
              to="/kanban"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800"
            >
              Kanban board <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <p className="mt-5 text-sm text-slate-500">No upcoming task deadlines.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingDeadlines.map((task) => (
                <li key={task._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{task.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {task.project?.name || 'Project'} &middot; {task.priority} priority
                    </p>
                  </div>
                  <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 tabular-nums">
                    {formatDate(task.dueDate)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
