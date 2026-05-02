import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format, isPast } from 'date-fns';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Tasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', priority: '', projectId: '' });

  const fetchTasks = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.priority) params.set('priority', filters.priority);
    if (filters.projectId) params.set('projectId', filters.projectId);
    const { data } = await api.get(`/tasks?${params}`);
    setTasks(data.tasks);
    setLoading(false);
  };

  useEffect(() => {
    api.get('/projects').then(({ data }) => setProjects(data.projects));
  }, []);

  useEffect(() => { fetchTasks(); }, [filters]);

  const handleStatusChange = async (taskId, status) => {
    try {
      const { data } = await api.put(`/tasks/${taskId}`, { status });
      setTasks(tasks.map(t => t._id === taskId ? data.task : t));
    } catch { toast.error('Failed to update'); }
  };

  const clearFilters = () => setFilters({ status: '', priority: '', projectId: '' });
  const hasFilters = filters.status || filters.priority || filters.projectId;

  return (
    <div className="space-y-5 animate-slide-up">
      <div>
        <h1 className="text-xl font-semibold">All Tasks</h1>
        <p className="text-gray-500 text-sm mt-0.5">{tasks.length} task{tasks.length !== 1 ? 's' : ''}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <select className="input !w-auto text-sm py-1.5" value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All statuses</option>
          <option value="todo">To Do</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select className="input !w-auto text-sm py-1.5" value={filters.priority}
          onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
          <option value="">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select className="input !w-auto text-sm py-1.5" value={filters.projectId}
          onChange={(e) => setFilters({ ...filters, projectId: e.target.value })}>
          <option value="">All projects</option>
          {projects.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        {hasFilters && (
          <button onClick={clearFilters} className="text-xs text-gray-500 hover:text-gray-300 px-2 py-1.5">✕ Clear</button>
        )}
      </div>

      {loading && <div className="text-gray-500 text-sm text-center py-8">Loading tasks...</div>}

      {!loading && tasks.length === 0 && (
        <div className="card p-10 text-center text-gray-500 text-sm">No tasks found.</div>
      )}

      <div className="space-y-2">
        {tasks.map(task => {
          const overdue = task.deadline && task.status !== 'done' && isPast(new Date(task.deadline));
          return (
            <div key={task._id} className={`card p-4 flex items-center gap-4 hover:border-surface-200/20 transition-all ${overdue ? 'border-red-900/40' : ''}`}>
              <div className="w-1 h-10 rounded-full flex-shrink-0" style={{ backgroundColor: task.project?.color || '#6366f1' }} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{task.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Link to={`/projects/${task.project?._id}`} className="text-xs text-gray-500 hover:text-brand-400">{task.project?.name}</Link>
                  {task.assignedTo && <span className="text-xs text-gray-600">· {task.assignedTo.name}</span>}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className={`badge-${task.priority}`}>{task.priority}</span>
                {task.deadline && (
                  <span className={`text-xs font-mono ${overdue ? 'text-red-400' : 'text-gray-500'}`}>
                    {format(new Date(task.deadline), 'MMM d')}
                  </span>
                )}
                <select
                  className="text-xs bg-surface-800 border border-surface-200/10 rounded px-2 py-1 text-gray-400 focus:outline-none"
                  value={task.status}
                  onChange={(e) => handleStatusChange(task._id, e.target.value)}
                  disabled={task.assignedTo?._id !== user?._id && task.createdBy?._id !== user?._id && user?.role !== 'admin'}
                >
                  <option value="todo">Todo</option>
                  <option value="in-progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
