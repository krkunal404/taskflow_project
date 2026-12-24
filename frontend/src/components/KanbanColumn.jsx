import TaskCard from './TaskCard';

const COLUMN_ACCENTS = {
  'To Do': 'border-t-slate-500',
  'In Progress': 'border-t-blue-700',
  Done: 'border-t-emerald-600',
};

export default function KanbanColumn({
  status,
  tasks,
  onEditTask,
  onDeleteTask,
  onStatusChange,
  onDragStart,
  onDropTask,
}) {
  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => onDropTask?.(e, status)}
      className={`flex min-h-[420px] flex-col rounded-lg border border-slate-200 border-t-[3px] bg-slate-100/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60 ${
        COLUMN_ACCENTS[status] || 'border-t-slate-400'
      }`}
    >
      <div className="mb-3 flex items-center justify-between px-0.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">{status}</h3>
        <span className="rounded bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 tabular-nums dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
          {tasks.length}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2.5">
        {tasks.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-md border border-dashed border-slate-300 bg-white/40 p-6 text-center text-xs text-slate-400 dark:border-slate-700 dark:bg-slate-900/40">
            No tasks in {status}
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              draggable
              onDragStart={onDragStart}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onStatusChange={onStatusChange}
            />
          ))
        )}
      </div>
    </div>
  );
}
