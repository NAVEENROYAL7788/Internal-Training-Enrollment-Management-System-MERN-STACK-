import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, GraduationCap, Trash2, UserCheck } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';
import { StatusBadge } from '../components/StatusBadge';
import { Button } from '../components/ui/Button';
import { GlassSurface } from '../components/ui/GlassSurface';

export function MyEnrollmentsPage() {
  const { addToast } = useToast();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadEnrollments = useCallback(async () => {
    try {
      const res = await api.get('/enrollments/my');
      setEnrollments(res.data.enrollments || []);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load enrollments', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadEnrollments();
  }, [loadEnrollments]);

  const handleWithdraw = async (id) => {
    setBusyId(id);
    try {
      await api.delete(`/enrollments/${id}`);
      addToast('Successfully withdrawn from training', 'info');
      await loadEnrollments();
      window.dispatchEvent(new Event('fsd32:enrollments-changed'));
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not withdraw', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-sky-400">
            Employee Learning Path
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            My Enrollments
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Track your active training seats and completed certifications.
          </p>
        </div>

        <Button as={Link} to="/" variant="glass" size="md">
          Browse Catalog
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="glass-panel h-24 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : enrollments.length === 0 ? (
        <GlassSurface elevation="panel" className="rounded-2xl border-dashed p-12 text-center space-y-3">
          <GraduationCap className="h-8 w-8 text-indigo-400 mx-auto" />
          <p className="text-sm text-white font-medium">No enrollments yet</p>
          <p className="text-xs text-slate-400">
            Head over to the Training Catalog to reserve your seat in an upcoming session.
          </p>
          <Button as={Link} to="/" variant="primary" size="md">
            Explore Trainings
          </Button>
        </GlassSurface>
      ) : (
        <div className="space-y-3">
          {enrollments.map((item) => {
            const t = item.training_id;
            if (!t) return null;
            return (
              <div
                key={item._id}
                className="glass-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl p-5"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <StatusBadge status={item.status} />
                    <span className="text-xs font-mono text-slate-400">
                      Enrolled {new Date(item.enrolled_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-white truncate">{t.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06] px-2.5 py-1">
                      <UserCheck className="h-3.5 w-3.5 text-indigo-400" />
                      {t.trainer_id?.full_name || 'Trainer'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06] px-2.5 py-1 font-mono text-[11px]">
                      <Calendar className="h-3.5 w-3.5 text-cyan-400" />
                      {new Date(t.start_date).toLocaleDateString()} –{' '}
                      {new Date(t.end_date).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.status === 'ENROLLED' && (
                    <button
                      onClick={() => handleWithdraw(item._id)}
                      disabled={busyId === item._id}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.05] hover:bg-rose-500/15 hover:text-rose-200 hover:border-rose-400/30 px-3.5 py-2 text-xs font-medium text-slate-200 transition-all disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {busyId === item._id ? 'Withdrawing...' : 'Withdraw'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
