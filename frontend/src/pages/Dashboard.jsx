import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { format, isPast } from 'date-fns';

const StatCard = ({ label, value, color, icon }) => (
  <div className="card p-5 flex items-center gap-4">
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg ${color}`}>{icon}</div>
    <div>
      <p className="text-2xl font-semibold">{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  </div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tasks/dashboard')
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-gray-500 text-sm pt-10 text-center">Loading dashboard...</div>;

  const { stats, recentTasks } = data;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold">Good day, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-gray-500 text-sm mt-0.5">Here's your workspace overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard label="Total tasks" value={stats.total} color="bg-brand-500/15 text-brand-400" icon="◻" />
        <StatCard label="Completed" value={stats.done} color="bg-emerald-500/15 text-emerald-400" icon="✓" />
        <StatCard label="In progress" value={stats.inProgress} color="bg-blue-500/15 text-blue-400" icon="◑" />
        <StatCard label="To do" value={stats.todo} color="bg-gray-700 text-gray-400" icon="○" />
        <StatCard label="Overdue" value={stats.overdue} color="bg-red-500/15 text-red-400" icon="!" />
      </div>

      {/* Progress bar */}
      {stats.total > 0 && (
        <div className="card p-5">
          <div className="flex justify-between text-xs text-gray-400 mb-2">
            <span>Overall completion</span>
            <span className="font-mono">{Math.round((stats.done / stats.total) * 100)}%</span>
          </div>
          <div className="h-2 bg-surface-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-500 to-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${(stats.done / stats.total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Recent tasks */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-gray-300">Recent activity</h2>
          <Link to="/tasks" className="text-xs text-brand-400 hover:text-brand-300">View all →</Link>
        </div>
        <div className="space-y-2">
          {recentTasks.length === 0 && (
            <div className="card p-6 text-center text-gray-500 text-sm">No tasks yet. Create a project to get started.</div>
          )}
          {recentTasks.map((task) => {
            const overdue = task.deadline && task.status !== 'done' && isPast(new Date(task.deadline));
            return (
              <div key={task._id} className="card p-4 flex items-center gap-3 hover:border-surface-200/20 transition-all">
                <div className="w-1.5 h-8 rounded-full flex-shrink-0" style={{ backgroundColor: task.project?.color || '#6366f1' }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{task.title}</p>
                  <p className="text-xs text-gray-500">{task.project?.name}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {overdue && <span className="text-xs text-red-400 font-mono">overdue</span>}
                  {task.deadline && (
                    <span className="text-xs text-gray-500 font-mono">{format(new Date(task.deadline), 'MMM d')}</span>
                  )}
                  <span className={`badge-${task.status}`}>{task.status}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
