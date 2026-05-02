import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';

const COLORS = ['#6366f1','#ec4899','#f59e0b','#10b981','#3b82f6','#8b5cf6','#ef4444','#14b8a6'];

export default function Projects() {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', color: '#6366f1' });
  const [saving, setSaving] = useState(false);

  const fetchProjects = () =>
    api.get('/projects').then(({ data }) => setProjects(data.projects)).finally(() => setLoading(false));

  useEffect(() => { fetchProjects(); }, []);

  const handleCreate = async () => {
    if (!form.name.trim()) return toast.error('Project name required');
    setSaving(true);
    try {
      await api.post('/projects', form);
      toast.success('Project created!');
      setShowModal(false);
      setForm({ name: '', description: '', color: '#6366f1' });
      fetchProjects();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this project and all its tasks?')) return;
    try {
      await api.delete(`/projects/${id}`);
      toast.success('Project deleted');
      setProjects(projects.filter(p => p._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Projects</h1>
          <p className="text-gray-500 text-sm mt-0.5">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        {isAdmin && (
          <button onClick={() => setShowModal(true)} className="btn-primary text-sm">
            + New project
          </button>
        )}
      </div>

      {loading && <div className="text-gray-500 text-sm text-center py-10">Loading...</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => (
          <div key={project._id} className="card p-5 hover:border-surface-200/20 transition-all group">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project.color }} />
                <span className={`text-xs px-2 py-0.5 rounded-full bg-surface-800 text-gray-400 capitalize`}>{project.status}</span>
              </div>
              {isAdmin && (
                <button
                  onClick={() => handleDelete(project._id)}
                  className="text-xs text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                >✕</button>
              )}
            </div>
            <Link to={`/projects/${project._id}`}>
              <h3 className="font-semibold mb-1 hover:text-brand-400 transition-colors">{project.name}</h3>
            </Link>
            {project.description && (
              <p className="text-xs text-gray-500 mb-3 line-clamp-2">{project.description}</p>
            )}
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-surface-200/10">
              <div className="flex -space-x-1.5">
                {project.members.slice(0, 4).map((m) => (
                  <div key={m._id} className="w-6 h-6 rounded-full bg-brand-500 border border-surface-900 flex items-center justify-center text-xs font-bold" title={m.name}>
                    {m.name?.[0]?.toUpperCase()}
                  </div>
                ))}
                {project.members.length > 4 && (
                  <div className="w-6 h-6 rounded-full bg-surface-800 border border-surface-900 flex items-center justify-center text-xs text-gray-400">+{project.members.length - 4}</div>
                )}
              </div>
              <Link to={`/projects/${project._id}`} className="text-xs text-brand-400 hover:text-brand-300">Open →</Link>
            </div>
          </div>
        ))}
      </div>

      {!loading && projects.length === 0 && (
        <div className="card p-10 text-center">
          <p className="text-gray-500 mb-3">No projects yet</p>
          {isAdmin && <button onClick={() => setShowModal(true)} className="btn-primary text-sm">Create your first project</button>}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="New project">
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Project name *</label>
            <input className="input" placeholder="e.g. Website Redesign" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Description</label>
            <textarea className="input resize-none" rows={3} placeholder="What is this project about?"
              value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-2">Color</label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button key={c} onClick={() => setForm({ ...form, color: c })}
                  className={`w-6 h-6 rounded-full transition-all ${form.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-surface-900 scale-110' : ''}`}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={() => setShowModal(false)} className="btn-ghost flex-1 text-sm">Cancel</button>
            <button onClick={handleCreate} disabled={saving} className="btn-primary flex-1 text-sm">
              {saving ? 'Creating...' : 'Create project'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
