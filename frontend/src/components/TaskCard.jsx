import { Calendar, Pencil, Trash2, User } from 'lucide-react';
import { formatDate } from '../utils/formatters';

const PRIORITY_STYLES = {
  Low: 'border border-slate-200 bg-slate-50 text-slate-600',
  Medium: 'border border-amber-200 bg-amber-50 text-amber-800',
  High: 'border border-red-200 bg-red-50 text-red-700',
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
  return (
    <div
      draggable={draggable}
      onDragStart={(e) => onDragStart?.(e, task)}
      className={`rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs transition-colors duration-150 hover:border-slate-300 ${
        draggable ? 'cursor-grab active:cursor-grabbing' : ''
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
              className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(task)}
              aria-label={`Delete ${task.title}`}
              className="rounded p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <h4 className="mt-2 text-sm font-semibold text-slate-900">{task.title}</h4>
      {task.description && (
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">{task.description}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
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
        <div className="mt-3 border-t border-slate-100 pt-2.5">
          <label className="sr-only" htmlFor={`status-${task._id}`}>
            Change status for {task.title}
          </label>
          <select
            id={`status-${task._id}`}
            value={task.status}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
            className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/20"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
