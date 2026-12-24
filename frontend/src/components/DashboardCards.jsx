import { CheckCircle2, Clock, FolderKanban, ListTodo, CircleDot } from 'lucide-react';

export default function DashboardCards({ stats }) {
  const cards = [
    {
      label: 'Total Projects',
      value: stats.totalProjects,
      icon: FolderKanban,
      accent: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Total Tasks',
      value: stats.totalTasks,
      icon: ListTodo,
      accent: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'To Do',
      value: stats.todoTasks,
      icon: CircleDot,
      accent: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'In Progress',
      value: stats.inProgressTasks,
      icon: Clock,
      accent: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Completed',
      value: stats.completedTasks,
      icon: CheckCircle2,
      accent: 'bg-emerald-50 text-emerald-700',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-lg border border-slate-200 bg-white p-4 shadow-2xs transition-colors duration-150 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{card.label}</span>
              <div className={`flex h-7 w-7 items-center justify-center rounded-md ${card.accent}`}>
                <Icon className="h-3.5 w-3.5" />
              </div>
            </div>
            <p className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
              {card.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
