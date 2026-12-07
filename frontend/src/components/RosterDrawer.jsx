import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Users, X } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from './StatusBadge';

export function RosterDrawer({ training, onClose, onUpdated }) {
  const { addToast } = useToast();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [completingId, setCompletingId] = useState(null);

  useEffect(() => {
    if (!training) return;
    setLoading(true);
    api
      .get(`/trainings/${training._id}/enrollments`)
      .then((res) => setEnrollments(res.data.enrollments || []))
      .catch((err) => {
        addToast(err.response?.data?.message || 'Failed to load roster', 'error');
      })
      .finally(() => setLoading(false));
  }, [training, addToast]);

  const handleComplete = async (enrollmentId) => {
    setCompletingId(enrollmentId);
    try {
      await api.patch(`/enrollments/${enrollmentId}/complete`);
      setEnrollments((prev) =>
        prev.map((e) => (e._id === enrollmentId ? { ...e, status: 'COMPLETED' } : e))
      );
      addToast('Marked enrollment as completed', 'success');
      if (onUpdated) onUpdated();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not update enrollment', 'error');
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <AnimatePresence>
      {training && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-md"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/[0.1] bg-[#0B0E18]/85 backdrop-blur-2xl shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-white/[0.08] px-6 py-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
                  <Users className="h-3.5 w-3.5" />
                  <span>ENROLLMENT ROSTER</span>
                </div>
                <h2 className="text-base font-semibold text-white">{training.title}</h2>
                <p className="mt-0.5 text-xs font-mono text-slate-400">
                  {training.enrolled_count} / {training.seat_limit} seats occupied
                </p>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {loading ? (
                <p className="text-sm text-slate-400">Loading enrolled employees...</p>
              ) : enrollments.length === 0 ? (
                <div className="glass-panel rounded-xl border-dashed p-8 text-center">
                  <p className="text-sm text-slate-400">No employees enrolled yet.</p>
                </div>
              ) : (
                enrollments.map((item) => (
                  <div
                    key={item._id}
                    className="glass-panel flex items-center justify-between gap-3 rounded-xl p-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {item.employee_id?.full_name}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {item.employee_id?.department} · {item.employee_id?.email}
                      </p>
                    </div>

                    {item.status === 'COMPLETED' ? (
                      <StatusBadge status="COMPLETED" />
                    ) : (
                      <button
                        onClick={() => handleComplete(item._id)}
                        disabled={completingId === item._id}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25 transition-colors disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {completingId === item._id ? 'Saving...' : 'Complete'}
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
