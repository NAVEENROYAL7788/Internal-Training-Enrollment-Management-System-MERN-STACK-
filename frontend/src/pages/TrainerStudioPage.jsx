import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Edit3, Plus, Trash2, Users, X } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { CapacityBar } from '../components/CapacityBar';
import { StatusBadge } from '../components/StatusBadge';
import { RosterDrawer } from '../components/RosterDrawer';

const EMPTY_FORM = {
  title: '',
  description: '',
  seat_limit: 10,
  start_date: '',
  end_date: '',
};

export function TrainerStudioPage() {
  const { addToast } = useToast();
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [rosterTraining, setRosterTraining] = useState(null);

  const loadMyTrainings = useCallback(async () => {
    try {
      const res = await api.get('/trainings?mine=true');
      setTrainings(res.data.trainings || []);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load trainer programs', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadMyTrainings();
  }, [loadMyTrainings]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    setForm({
      title: t.title,
      description: t.description,
      seat_limit: t.seat_limit,
      start_date: t.start_date ? t.start_date.slice(0, 10) : '',
      end_date: t.end_date ? t.end_date.slice(0, 10) : '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        seat_limit: Number(form.seat_limit),
      };
      if (editing) {
        await api.patch(`/trainings/${editing._id}`, payload);
        addToast('Training program updated', 'success');
      } else {
        await api.post('/trainings', payload);
        addToast('Training program created', 'success');
      }
      setModalOpen(false);
      await loadMyTrainings();
    } catch (err) {
      addToast(err.response?.data?.message || 'Save failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkCompleted = async (t) => {
    try {
      await api.patch(`/trainings/${t._id}`, { status: 'COMPLETED' });
      addToast(`Marked "${t.title}" as COMPLETED`, 'success');
      await loadMyTrainings();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  const handleDelete = async (t) => {
    try {
      await api.delete(`/trainings/${t._id}`);
      addToast('Training program deleted', 'info');
      await loadMyTrainings();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to delete program', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-sky-400">
            Trainer Control Plane
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Trainer Studio
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Create training cohorts, adjust seat limits, and manage enrolled employee rosters.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 hover:from-indigo-400 hover:via-violet-400 hover:to-purple-400 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_0_24px_rgba(99,102,241,0.35)] transition-all active:scale-[0.97]"
        >
          <Plus className="h-4 w-4" />
          New Training Program
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="glass-panel h-32 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : trainings.length === 0 ? (
        <div className="glass-panel rounded-2xl border-dashed p-12 text-center space-y-3">
          <p className="text-sm text-slate-300 font-medium">You haven’t created any programs yet</p>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            Create Your First Program
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {trainings.map((t) => (
            <div
              key={t._id}
              className="glass-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-2.5 flex-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <StatusBadge status={t.status} />
                  <span className="text-xs font-mono text-slate-400">
                    {new Date(t.start_date).toLocaleDateString()} –{' '}
                    {new Date(t.end_date).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-white">{t.title}</h3>
                <p className="text-sm text-slate-300/80 line-clamp-2">{t.description}</p>
                <div className="max-w-sm pt-1">
                  <CapacityBar enrolledCount={t.enrolled_count} seatLimit={t.seat_limit} />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={() => setRosterTraining(t)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.05] hover:bg-white/[0.1] px-3 py-2 text-xs font-medium text-white transition-all"
                >
                  <Users className="h-3.5 w-3.5 text-cyan-400" />
                  Roster ({t.enrolled_count})
                </button>

                <button
                  onClick={() => openEdit(t)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.05] hover:bg-white/[0.1] px-3 py-2 text-xs font-medium text-white transition-all"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>

                {t.status !== 'COMPLETED' && (
                  <button
                    onClick={() => handleMarkCompleted(t)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 hover:bg-emerald-500/25 px-3 py-2 text-xs font-medium text-emerald-200 transition-all"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Complete
                  </button>
                )}

                <button
                  onClick={() => handleDelete(t)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/15 hover:bg-rose-500/25 px-3 py-2 text-xs font-medium text-rose-200 transition-all"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Glassmorphic Create / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-black/75 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="glass-panel relative z-10 w-full max-w-lg rounded-2xl p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold text-white">
                  {editing ? 'Edit Training Program' : 'Create Training Program'}
                </h2>
                <button
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Program Title
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., Distributed Systems & Kafka"
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Description
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Key outcomes, syllabus, and prerequisites..."
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Seat Limit
                    </label>
                    <input
                      type="number"
                      required
                      min={editing ? Math.max(1, editing.enrolled_count) : 1}
                      value={form.seat_limit}
                      onChange={(e) => setForm({ ...form, seat_limit: e.target.value })}
                      className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Start Date
                    </label>
                    <input
                      type="date"
                      required
                      value={form.start_date}
                      onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                      className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      End Date
                    </label>
                    <input
                      type="date"
                      required
                      value={form.end_date}
                      onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                      className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-white/[0.1] px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.05]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 hover:from-indigo-400 hover:via-violet-400 hover:to-purple-400 px-5 py-2 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {submitting ? 'Saving...' : editing ? 'Save Changes' : 'Create Program'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <RosterDrawer
        training={rosterTraining}
        onClose={() => setRosterTraining(null)}
        onUpdated={loadMyTrainings}
      />
    </div>
  );
}
