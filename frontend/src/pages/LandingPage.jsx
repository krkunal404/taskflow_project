import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FolderKanban,
  History,
  KanbanSquare,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import heroWorkspaceImg from '../assets/hero-workspace.jpg';
import teamCollabImg from '../assets/team-collab.jpg';
import BrandLogo from '../components/BrandLogo';
import { useTheme } from '../context/ThemeContext';
import useAuth from '../hooks/useAuth';

const CAPABILITIES = [
  {
    icon: FolderKanban,
    title: 'Project Workspaces',
    description:
      'Organize company deliverables by project, manage team rosters, and track completion percentages in real time.',
  },
  {
    icon: KanbanSquare,
    title: 'Forward-Only Kanban',
    description:
      'Move tasks cleanly from To Do to In Progress to Done with drag-and-drop, priority tags, and submission locks.',
  },
  {
    icon: BarChart3,
    title: 'Workload & Bottlenecks',
    description:
      'Visualize per-member task load, spot lagging assignments early, and reassign helpers in one click.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Register Organization',
    detail:
      'Project Owners create a company workspace and invite or add employees from the Team directory.',
  },
  {
    step: '02',
    title: 'Assign & Rebalance',
    detail:
      'Managers assign prioritized tasks with due dates and monitor team capacity via the workload chart.',
  },
  {
    step: '03',
    title: 'Submit & Audit',
    detail:
      'Employees advance tasks forward with locked submissions while managers review tamper-proof audit logs.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-[#f6f8fa] text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5">
              <BrandLogo size={30} />
              <span className="text-base font-semibold tracking-tight">TaskFlow</span>
            </Link>

            <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400 md:flex">
              <a href="#capabilities" className="transition-colors hover:text-slate-900 dark:hover:text-white">
                Capabilities
              </a>
              <a href="#governance" className="transition-colors hover:text-slate-900 dark:hover:text-white">
                Governance
              </a>
              <a href="#workflow" className="transition-colors hover:text-slate-900 dark:hover:text-white">
                Workflow
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
              >
                Open Workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-md border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
            <div className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 rounded border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                <ShieldCheck className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400" />
                Enterprise Project &amp; Task Governance
              </p>

              <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:text-[42px]">
                Operational clarity for project and task execution.
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
                TaskFlow gives managers and engineering teams one structured workspace for project
                planning, forward-only Kanban execution, workload balancing, and tamper-proof audit
                logs.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/login'}
                  className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
                >
                  {isAuthenticated ? 'Go to Dashboard' : 'Sign In & Start Working'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {!isAuthenticated && (
                  <Link
                    to="/register"
                    className="rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    Create Owner Account
                  </Link>
                )}
              </div>

              <div className="mt-8 grid grid-cols-1 gap-3 border-t border-slate-100 pt-6 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400 sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400" />
                  <span>Forward-only status lock</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400" />
                  <span>Company-scoped teams</span>
                </div>
                <div className="flex items-center gap-2">
                  <History className="h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400" />
                  <span>Manager audit trail</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-md dark:border-slate-800 dark:bg-slate-950">
                <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">
                    app.taskflow / workspace
                  </span>
                </div>
                <img
                  src={heroWorkspaceImg}
                  alt="TaskFlow dashboard, Kanban board, and team workload report interface"
                  className="block h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section id="capabilities" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              Core Capabilities
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Built for accountable project delivery
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Every view is structured around real database state, clear ownership, and measurable
              progress.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {CAPABILITIES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-lg border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Editorial Collaboration & Governance Spotlight */}
        <section
          id="governance"
          className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm dark:border-slate-800">
                <img
                  src={teamCollabImg}
                  alt="Engineering and operations team collaborating around project timelines"
                  className="block h-auto w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Manager &amp; Team Hierarchy
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                Clear permissions with zero ambiguity
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                TaskFlow separates workspace administration from day-to-day task execution so teams
                move faster without losing accountability.
              </p>

              <ul className="mt-6 space-y-3.5 text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400" />
                  <span>
                    <strong>Project Owners &amp; Managers</strong> create projects, add company
                    employees, assign tasks, and rebalance overloaded teammates.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400" />
                  <span>
                    <strong>Team Members</strong> focus on assigned deliverables and advance tasks
                    forward without altering scope or reverting completed work.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-700 dark:text-blue-400" />
                  <span>
                    <strong>Project-Wise Audit Logs</strong> record every creation, reassignment,
                    and submission with actor and timestamp.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 3-Step Workflow */}
        <section id="workflow" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              How It Works
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              From workspace setup to verified delivery
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-lg border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="font-mono text-xs font-semibold text-blue-700 dark:text-blue-400">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="border-t border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Ready to review the workspace?
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Sign in with your account, Google OAuth, or try the built-in test workspace.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={isAuthenticated ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800"
              >
                Launch TaskFlow
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-[#f6f8fa] py-6 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <span>TaskFlow &middot; Collaborative Project &amp; Task Management</span>
          <span>MERN Stack &middot; Role-Based Workflow</span>
        </div>
      </footer>
    </div>
  );
}
