import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { format, isPast } from 'date-fns';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import TaskForm from '../components/TaskForm';

export default function ProjectDetail() {
  const { id } = useParams();
  const { isAdmin, user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [editTask, setEditTask] = useState(null);

  const isOwner = project?.owner?._id === user?._id;
  const canManage = isAdmin || isOwner;

  const fetchAll = async () => {
    const [pRes, tRes, uRes] = await Promise.all([
      api.get(`/projects/${id}`),
      api.get(`/tasks?projectId=${id}`),
      api.get('/users'),
    ]);
    setProject(pRes.data.project);
    setTasks(tRes.data.tasks);
    setAllUsers(uRes.data.users);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, [id]);

  const handleAddMember = async () => {
    if (!selectedUserId) return;
    try {
      await api.post(`/projects/${id}/members`, { userId: selectedUserId });
      toast.success('Member added');
      setShowMemberModal(false);
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleRemoveMember = async (userId) => {
    if (!confirm('Remove this member?')) return;
    try {
      await api.delete(`/projects/${id}/members/${userId}`);
      toast.success('Member removed');
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      toast.success('Task deleted');
      setTasks(tasks.filter(t => t._id !== taskId));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      const { data } = await api.put(`/tasks/${taskId}`, { status });
      setTasks(tasks.map(t => t._id === taskId ? data.task : t));
    } catch (err) { toast.error('Failed to update status'); }
  };

  if (loading) return <div className="text-gray-500 text-sm text-center py-10">Loading project...</div>;
  if (!project) return <div className="text-center py-10"><p className="text-gray-500">Project not found.</p><Link to="/projects" className="text-brand-400 text-sm">← Back</Link></div>;

  const columns = [
    { key: 'todo', label: 'To Do', cls: 'text-gray-400' },
    { key: 'in-progress', label: 'In Progress', cls: 'text-blue-400' },
    { key: 'done', label: 'Done', cls: 'text-emerald-400' },
  ];

  const nonMembers = allUsers.filter(u => !project.members.some(m => m._id === u._id));

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link to="/projects" className="text-xs text-gray-500 hover:text-gray-300 mb-2 inline-block">← Projects</Link>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project.color }} />
            <h1 className="text-xl font-semibold">{project.name}</h1>
          </div>
          {project.description && <p className="text-sm text-gray-500 mt-1 ml-6">{project.description}</p>}
        </div>
        <div className="flex gap-2">
          {canManage && (
            <button onClick={() => setShowMemberModal(true)} className="btn-ghost text-sm">+ Member</button>
          )}
          <button onClick={() => { setEditTask(null); setShowTaskModal(true); }} className="btn-primary text-sm">+ Task</button>
        </div>
      </div>

      {/* Members */}
      <div className="card p-4">
        <p className="text-xs text-gray-500 mb-2 font-medium">Team members</p>
        <div className="flex flex-wrap gap-2">
          {project.members.map(m => (
            <div key={m._id} className="flex items-center gap-1.5 bg-surface-800 rounded-lg px-2.5 py-1.5 group">
              <div className="w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center text-xs font-bold">{m.name?.[0]}</div>
              <span className="text-xs">{m.name}</span>
              <span className="text-xs text-gray-600 capitalize">({m.role})</span>
              {canManage && m._id !== project.owner._id && (
                <button onClick={() => handleRemoveMember(m._id)}
                  className="ml-1 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all text-xs">✕</button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Task board */}
      <div className="grid grid-cols-3 gap-4">
        {columns.map(({ key, label, cls }) => {
          const colTasks = tasks.filter(t => t.status === key);
          return (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between mb-2">
                <span className={`text-xs font-semibold uppercase tracking-wider ${cls}`}>{label}</span>
                <span className="text-xs bg-surface-800 text-gray-400 px-1.5 py-0.5 rounded font-mono">{colTasks.length}</span>
              </div>
              {colTasks.map(task => {
                const overdue = task.deadline && task.status !== 'done' && isPast(new Date(task.deadline));
                return (
                  <div key={task._id} className="card p-3 space-y-2 hover:border-surface-200/20 transition-all group">
                    <div className="flex items-start justify-between gap-1">
                      <p className="text-sm font-medium leading-snug">{task.title}</p>
                      {(canManage || task.createdBy?._id === user?._id) && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                          <button onClick={() => { setEditTask(task); setShowTaskModal(true); }} className="text-xs text-gray-500 hover:text-brand-400">✎</button>
                          <button onClick={() => handleDeleteTask(task._id)} className="text-xs text-gray-500 hover:text-red-400">✕</button>
                        </div>
                      )}
                    </div>
                    {task.description && <p className="text-xs text-gray-500 line-clamp-2">{task.description}</p>}
                    <div className="flex items-center justify-between flex-wrap gap-1">
                      <span className={`badge-${task.priority}`}>{task.priority}</span>
                      {task.assignedTo && (
                        <div className="flex items-center gap-1">
                          <div className="w-4 h-4 rounded-full bg-brand-500 flex items-center justify-center text-xs">{task.assignedTo.name?.[0]}</div>
                          <span className="text-xs text-gray-500">{task.assignedTo.name?.split(' ')[0]}</span>
                        </div>
                      )}
                    </div>
                    {task.deadline && (
                      <p className={`text-xs font-mono ${overdue ? 'text-red-400' : 'text-gray-500'}`}>
                        {overdue ? '⚠ ' : ''}Due {format(new Date(task.deadline), 'MMM d')}
                      </p>
                    )}
                    <select
                      className="w-full text-xs bg-surface-800 border border-surface-200/10 rounded px-2 py-1 text-gray-400 focus:outline-none"
                      value={task.status}
                      onChange={(e) => handleStatusChange(task._id, e.target.value)}
                    >
                      <option value="todo">To Do</option>
                      <option value="in-progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Task Modal */}
      <Modal open={showTaskModal} onClose={() => { setShowTaskModal(false); setEditTask(null); }}
        title={editTask ? 'Edit task' : 'New task'}>
        <TaskForm
          projectId={id}
          members={project.members}
          task={editTask}
          onSuccess={(saved) => {
            if (editTask) {
              setTasks(tasks.map(t => t._id === saved._id ? saved : t));
            } else {
              setTasks([saved, ...tasks]);
            }
            setShowTaskModal(false);
            setEditTask(null);
          }}
          onCancel={() => { setShowTaskModal(false); setEditTask(null); }}
        />
      </Modal>

      {/* Add Member Modal */}
      <Modal open={showMemberModal} onClose={() => setShowMemberModal(false)} title="Add member">
        <div className="space-y-4">
          <select className="input" value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)}>
            <option value="">Select a user...</option>
            {nonMembers.map(u => (
              <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
            ))}
          </select>
          <div className="flex gap-2">
            <button onClick={() => setShowMemberModal(false)} className="btn-ghost flex-1 text-sm">Cancel</button>
            <button onClick={handleAddMember} className="btn-primary flex-1 text-sm">Add member</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
