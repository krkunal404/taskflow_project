import { Menu } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';

function getPageTitle(pathname) {
  if (pathname.startsWith('/projects/')) return 'Project Details';
  if (pathname.startsWith('/projects')) return 'Projects';
  if (pathname.startsWith('/kanban')) return 'Kanban Board';
  if (pathname.startsWith('/profile')) return 'Profile Settings';
  return 'Dashboard';
}

export default function Navbar({ onOpenSidebar }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const initials = (user?.name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="rounded-md p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2 text-sm">
          <span className="hidden text-slate-400 sm:inline">TaskFlow</span>
          <span className="hidden text-slate-300 sm:inline">/</span>
          <span className="font-medium text-slate-800">{getPageTitle(pathname)}</span>
        </div>
      </div>

      <Link
        to="/profile"
        className="flex items-center gap-2.5 rounded-lg px-2 py-1 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
      >
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-800 text-xs font-semibold text-white">
          {initials}
        </div>
        <div className="hidden text-left sm:block">
          <p className="text-xs font-semibold leading-none text-slate-900">{user?.name}</p>
          <p className="mt-0.5 text-[11px] leading-none text-slate-500">{user?.email}</p>
        </div>
      </Link>
    </header>
  );
}
