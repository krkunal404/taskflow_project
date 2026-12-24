import {
  FolderKanban,
  History,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import BrandLogo from './BrandLogo';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/kanban', label: 'Kanban Board', icon: KanbanSquare },
  { to: '/team', label: 'Team', icon: Users },
  { to: '/audit-logs', label: 'Audit Logs', icon: History },
  { to: '/profile', label: 'Profile', icon: UserCircle },
];

export default function Sidebar({ isOpen, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logout();
    onClose?.();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`group/sidebar fixed inset-y-0 left-0 z-40 flex h-full w-60 shrink-0 flex-col overflow-hidden border-r border-slate-800 bg-slate-900 text-slate-200 transition-all duration-200 lg:static lg:w-16 lg:hover:w-60 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-800 px-4">
          <Link to="/" className="flex items-center gap-3 overflow-hidden">
            <BrandLogo size={30} />
            <span className="whitespace-nowrap text-base font-semibold tracking-tight text-white transition-opacity duration-150 lg:opacity-0 lg:group-hover/sidebar:opacity-100">
              TaskFlow
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-4 pt-5 pb-2">
          <p className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-slate-500 transition-opacity duration-150 lg:opacity-0 lg:group-hover/sidebar:opacity-100">
            Workspace
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-x-hidden overflow-y-auto px-2.5" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                title={item.label}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive
                      ? 'bg-slate-800 text-white shadow-2xs ring-1 ring-slate-700/80'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap transition-opacity duration-150 lg:opacity-0 lg:group-hover/sidebar:opacity-100">
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-auto shrink-0 border-t border-slate-800 p-2.5">
          <button
            type="button"
            onClick={handleSignOut}
            title="Sign Out"
            aria-label="Sign Out"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors duration-150 hover:bg-red-950/50 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap transition-opacity duration-150 lg:opacity-0 lg:group-hover/sidebar:opacity-100">
              Sign Out
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
