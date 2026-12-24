import { AlertTriangle, BarChart3, CheckCircle2, UserPlus } from 'lucide-react';
import { useState } from 'react';

export default function WorkloadReport({
  project,
  tasks,
  companyEmployees = [],
  canManage = false,
  onReassignTask,
  onAddMemberAndAssign,
}) {
  const [selectedTaskByMember, setSelectedTaskByMember] = useState({});
  const [selectedHelperByMember, setSelectedHelperByMember] = useState({});
  const [busyMemberId, setBusyMemberId] = useState('');

  const members = project?.members || [];
  const now = Date.now();

  const stats = members.map((member) => {
    const memberId = member._id || member;
    const memberTasks = tasks.filter(
      (t) => (t.assignedTo?._id || t.assignedTo) === memberId
    );
    const todo = memberTasks.filter((t) => t.status === 'To Do').length;
    const inProgress = memberTasks.filter((t) => t.status === 'In Progress').length;
    const done = memberTasks.filter((t) => t.status === 'Done').length;
    const overdue = memberTasks.filter(
      (t) => t.status !== 'Done' && t.dueDate && new Date(t.dueDate).getTime() < now
    ).length;
    const pendingTasks = memberTasks.filter((t) => t.status !== 'Done');
    const pending = todo + inProgress;

    return {
      _id: memberId,
      name: member.name || 'Member',
      email: member.email || '',
      todo,
      inProgress,
      done,
      overdue,
      pending,
      total: memberTasks.length,
      pendingTasks,
    };
  });

  const avgPending =
    stats.length > 0
      ? stats.reduce((sum, s) => sum + s.pending, 0) / stats.length
      : 0;

  const maxTotal = Math.max(1, ...stats.map((s) => s.total));

  const enriched = stats.map((s) => {
    const isLagging = s.overdue > 0 || (s.pending >= 2 && s.pending > avgPending);
    const isAvailable = !isLagging && s.pending <= 1;
    return { ...s, isLagging, isAvailable };
  });

  const helpersPool = [
    ...members.map((m) => ({ _id: m._id || m, name: m.name, inProject: true })),
    ...companyEmployees
      .filter((emp) => !members.some((m) => (m._id || m) === emp._id))
      .map((emp) => ({ _id: emp._id, name: `${emp.name} (Add to project)`, inProject: false })),
  ];

  const handleAssignHelper = async (memberStat) => {
    const taskId =
      selectedTaskByMember[memberStat._id] || memberStat.pendingTasks[0]?._id;
    const helperId = selectedHelperByMember[memberStat._id];
    if (!taskId || !helperId) return;

    const helper = helpersPool.find((h) => h._id === helperId);
    setBusyMemberId(memberStat._id);
    try {
      if (helper && !helper.inProject && onAddMemberAndAssign) {
        await onAddMemberAndAssign(helperId, taskId);
      } else if (onReassignTask) {
        await onReassignTask(taskId, helperId);
      }
      setSelectedHelperByMember((prev) => ({ ...prev, [memberStat._id]: '' }));
    } finally {
      setBusyMemberId('');
    }
  };

  const laggingMembers = enriched.filter((m) => m.isLagging);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Team Workload &amp; Bottleneck Report
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Identify lagging members and reassign pending work to available teammates.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" /> Done
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-blue-700" /> In Progress
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" /> To Do
          </span>
        </div>
      </div>

      {laggingMembers.length > 0 && (
        <div className="mt-4 flex items-center gap-2.5 rounded-md border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            <strong>{laggingMembers.map((m) => m.name).join(', ')}</strong>{' '}
            {laggingMembers.length === 1 ? 'has' : 'have'} overdue or above-average pending tasks.
            You can assign a helper below.
          </span>
        </div>
      )}

      {enriched.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">No members in this project yet.</p>
      ) : (
        <div className="mt-5 space-y-4">
          {enriched.map((m) => {
            const donePct = (m.done / maxTotal) * 100;
            const progPct = (m.inProgress / maxTotal) * 100;
            const todoPct = (m.todo / maxTotal) * 100;
            const availableHelpers = helpersPool.filter((h) => h._id !== m._id);

            return (
              <div
                key={m._id}
                className="rounded-md border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {m.name}
                    </span>
                    {m.isLagging ? (
                      <span className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                        <AlertTriangle className="h-3 w-3" />
                        Lagging ({m.overdue > 0 ? `${m.overdue} overdue` : `${m.pending} pending`})
                      </span>
                    ) : m.isAvailable ? (
                      <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Available ({m.pending} pending)
                      </span>
                    ) : (
                      <span className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        Balanced ({m.pending} pending)
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    <span>Done: {m.done}</span>
                    <span>In Progress: {m.inProgress}</span>
                    <span>To Do: {m.todo}</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      Total: {m.total}
                    </span>
                  </div>
                </div>

                {/* Stacked horizontal bar graph */}
                <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded bg-slate-200 dark:bg-slate-800">
                  {m.done > 0 && (
                    <div
                      className="h-full bg-emerald-600 transition-all duration-200"
                      style={{ width: `${donePct}%` }}
                      title={`Done: ${m.done}`}
                    />
                  )}
                  {m.inProgress > 0 && (
                    <div
                      className="h-full bg-blue-700 transition-all duration-200"
                      style={{ width: `${progPct}%` }}
                      title={`In Progress: ${m.inProgress}`}
                    />
                  )}
                  {m.todo > 0 && (
                    <div
                      className="h-full bg-amber-500 transition-all duration-200"
                      style={{ width: `${todoPct}%` }}
                      title={`To Do: ${m.todo}`}
                    />
                  )}
                </div>

                {/* Reassign / Add helper action when member has pending tasks (Managers only) */}
                {canManage && m.pendingTasks.length > 0 && availableHelpers.length > 0 && (
                  <div className="mt-3 flex flex-col gap-2 border-t border-slate-200/80 pt-3 dark:border-slate-800 sm:flex-row sm:items-center">
                    <select
                      aria-label={`Select task from ${m.name} to reassign`}
                      value={selectedTaskByMember[m._id] || m.pendingTasks[0]._id}
                      onChange={(e) =>
                        setSelectedTaskByMember((prev) => ({ ...prev, [m._id]: e.target.value }))
                      }
                      className="min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {m.pendingTasks.map((t) => (
                        <option key={t._id} value={t._id}>
                          {t.title} ({t.status})
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label={`Select helper for ${m.name}`}
                      value={selectedHelperByMember[m._id] || ''}
                      onChange={(e) =>
                        setSelectedHelperByMember((prev) => ({ ...prev, [m._id]: e.target.value }))
                      }
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-700 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <option value="">Choose helper...</option>
                      {availableHelpers.map((h) => (
                        <option key={h._id} value={h._id}>
                          {h.name}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={
                        !selectedHelperByMember[m._id] || busyMemberId === m._id
                      }
                      onClick={() => handleAssignHelper(m)}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50 dark:bg-blue-700 dark:hover:bg-blue-800"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      {busyMemberId === m._id ? 'Assigning...' : 'Assign Helper'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
