import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';

export default function TaskForm({ projectId, members, task, onSuccess, onCancel }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    assignedTo: task?.assignedTo?._id || '',
    status: task?.status || 'todo',
    priority: task?.priority || 'medium',
    deadline: task?.deadline ? task.deadline.slice(0, 10) : '',
    tags: task?.tags?.join(', ') || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!form.title.trim()) return toast.error('Title required');
    setSaving(true);
    try {
      const payload = {
        ...form,
        project: projectId,
        assignedTo: form.assignedTo || null,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        deadline: form.deadline || null,
      };
      let data;
      if (task) {
        ({ data } = await api.put(`/tasks/${task._id}`, payload));
      } else {
        ({ data } = await api.post('/tasks', payload));
      }
      toast.success(task ? 'Task updated!' : 'Task created!');
      onSuccess(data.task);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save task');
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs text-gray-400 mb-1.5">Title *</label>
        <input className="input" placeholder="Task title" value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })} />
      </div>
      <div>
        <label className="block text-xs text-gray-400 mb-1.5">Description</label>
        <textarea className="input resize-none" rows={2} placeholder="Optional details"
          value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-400 mb-1.5">Status</label>
          <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1.5">Priority</label>
          <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-400 mb-1.5">Assign to</label>
          <select className="input" value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
            <option value="">Unassigned</option>
            {members?.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-400 mb-1.5">Deadline</label>
          <input type="date" className="input" value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
        </div>
      </div>
      <div>
        <label className="block text-xs text-gray-400 mb-1.5">Tags (comma-separated)</label>
        <input className="input" placeholder="e.g. design, frontend" value={form.tags}
          onChange={(e) => setForm({ ...form, tags: e.target.value })} />
      </div>
      <div className="flex gap-2 pt-1">
        <button onClick={onCancel} className="btn-ghost flex-1 text-sm">Cancel</button>
        <button onClick={handleSubmit} disabled={saving} className="btn-primary flex-1 text-sm">
          {saving ? 'Saving...' : task ? 'Update task' : 'Create task'}
        </button>
      </div>
    </div>
  );
}
