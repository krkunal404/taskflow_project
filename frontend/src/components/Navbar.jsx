import { Menu, Moon, Sun } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import useAuth from '../hooks/useAuth';

function getPageTitle(pathname) {
  if (pathname.startsWith('/projects/')) return 'Project Details';
  if (pathname.startsWith('/projects')) return 'Projects';
  if (pathname.startsWith('/kanban')) return 'Kanban Board';
  if (pathname.startsWith('/team')) return 'Team & Employees';
  if (pathname.startsWith('/audit-logs')) return 'Audit Logs';
  if (pathname.startsWith('/profile')) return 'Profile Settings';
  return 'Dashboard';
}

export default function Navbar({ onOpenSidebar }) {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { pathname } = useLocation();

  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="z-20 flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="rounded-md p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 text-sm">
          <Link to="/" className="hidden text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 sm:inline">
            TaskFlow
          </Link>
          <span className="hidden text-slate-300 dark:text-slate-700 sm:inline">/</span>
          <span className="font-medium text-slate-800 dark:text-slate-100">{getPageTitle(pathname)}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <Link
          to="/profile"
          className="flex items-center gap-2.5 rounded-lg px-2 py-1 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:hover:bg-slate-800"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-800 text-xs font-semibold text-white dark:bg-blue-700">
            {initials}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold leading-none text-slate-900 dark:text-slate-100">
              {user?.name}
            </p>
            <p className="mt-0.5 text-[11px] leading-none text-slate-500 dark:text-slate-400">
              {user?.email}
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}
