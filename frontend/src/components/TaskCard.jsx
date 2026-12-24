import { ArrowRight, Calendar, CheckCircle2, Lock, Pencil, Trash2, User } from 'lucide-react';
import { formatDate } from '../utils/formatters';

const PRIORITY_STYLES = {
  Low: 'border border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  Medium: 'border border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300',
  High: 'border border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300',
};

const STATUS_ORDER = {
  'To Do': 0,
  'In Progress': 1,
  Done: 2,
};

const STATUS_OPTIONS = ['To Do', 'In Progress', 'Done'];

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  draggable = false,
  onDragStart,
}) {
  const currentRank = STATUS_ORDER[task.status] ?? 0;
  const isDone = task.status === 'Done';
  const nextStatus = task.status === 'To Do' ? 'In Progress' : task.status === 'In Progress' ? 'Done' : null;
  const actionLabel = task.status === 'To Do' ? 'Start Task' : 'Submit Done';

  return (
    <div
      draggable={draggable && !isDone}
      onDragStart={(e) => {
        if (!isDone) onDragStart?.(e, task);
      }}
      className={`rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs transition-colors duration-150 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 ${
        draggable && !isDone ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${
            PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium
          }`}
        >
          {task.priority}
        </span>

        <div className="flex items-center gap-0.5">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label={`Edit ${task.title}`}
              className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(task)}
              aria-label={`Delete ${task.title}`}
              className="rounded p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 dark:hover:bg-red-950/50 dark:hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <h4 className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">{task.title}</h4>
      {task.description && (
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {task.description}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          {formatDate(task.dueDate)}
        </span>
        {task.assignedTo?.name && (
          <span className="inline-flex items-center gap-1">
            <User className="h-3.5 w-3.5 text-slate-400" />
            {task.assignedTo.name}
          </span>
        )}
      </div>

      {onStatusChange && (
        <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
          <label className="sr-only" htmlFor={`status-${task._id}`}>
            Change status for {task.title}
          </label>
          <select
            id={`status-${task._id}`}
            value={task.status}
            disabled={isDone}
            onChange={(e) => {
              const target = e.target.value;
              if ((STATUS_ORDER[target] ?? 0) >= currentRank) {
                onStatusChange(task._id, target);
              }
            }}
            className="min-w-0 flex-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {STATUS_OPTIONS.map((status) => (
              <option
                key={status}
                value={status}
                disabled={(STATUS_ORDER[status] ?? 0) < currentRank}
              >
                {status}
              </option>
            ))}
          </select>

          {nextStatus ? (
            <button
              type="button"
              onClick={() => onStatusChange(task._id, nextStatus)}
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-blue-700 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              {actionLabel}
              <ArrowRight className="h-3 w-3" />
            </button>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-3 w-3" />
              Locked
              <Lock className="h-2.5 w-2.5 opacity-70" />
            </span>
          )}
        </div>
      )}
    </div>
  );
}
