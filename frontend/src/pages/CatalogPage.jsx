import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Search, Users } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TrainingCard } from '../components/TrainingCard';
import { RosterDrawer } from '../components/RosterDrawer';
import { GlassSurface } from '../components/ui/GlassSurface';

const FILTERS = ['ALL', 'OPEN', 'FULL', 'COMPLETED'];

export function CatalogPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [rosterTraining, setRosterTraining] = useState(null);

  const fetchTrainings = useCallback(async () => {
    try {
      const res = await api.get('/trainings');
      setTrainings(res.data.trainings || []);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to load trainings', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchTrainings();
  }, [fetchTrainings]);

  const handleEnroll = async (trainingId) => {
    setBusyId(trainingId);
    try {
      await api.post('/enrollments', { training_id: trainingId });
      addToast('Successfully enrolled in training program', 'success');
      await fetchTrainings();
    } catch (err) {
      addToast(err.response?.data?.message || 'Enrollment failed', 'error');
      await fetchTrainings();
    } finally {
      setBusyId(null);
    }
  };

  const handleWithdraw = async (enrollmentId, trainingId) => {
    setBusyId(trainingId);
    try {
      await api.delete(`/enrollments/${enrollmentId}`);
      addToast('Withdrawn from training program', 'info');
      await fetchTrainings();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not withdraw', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const filtered = useMemo(() => {
    return trainings.filter((t) => {
      const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.trainer_id?.full_name?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [trainings, statusFilter, search]);

  const stats = useMemo(() => {
    const openCount = trainings.filter((t) => t.status === 'OPEN').length;
    const totalSeatsLeft = trainings.reduce(
      (acc, t) => acc + (t.status === 'OPEN' ? Math.max(0, t.seat_limit - t.enrolled_count) : 0),
      0
    );
    const enrolledCount = trainings.filter((t) => Boolean(t.my_enrollment)).length;
    return { total: trainings.length, openCount, totalSeatsLeft, enrolledCount };
  }, [trainings]);

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-500">
            Internal Learning Catalog
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50">
            Training Programs
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Browse upcoming cohorts, monitor live seat capacity, and reserve your spot.
          </p>
        </div>
      </div>

      {/* Single Horizontal Stats Bar with Vertical Dividers */}
      <GlassSurface
        elevation="panel"
        className="rounded-xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]"
      >
        <div className="px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-400">Total Programs</p>
            <p className="mt-1 text-xl font-semibold font-mono tabular-nums text-zinc-50">
              {stats.total}
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04] border border-white/[0.08] text-zinc-300">
            <BookOpen className="h-4 w-4" />
          </div>
        </div>

        <div className="px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-400">Open Seats Available</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-xl font-semibold font-mono tabular-nums text-zinc-50">
                {stats.totalSeatsLeft}
              </span>
              <span className="text-xs font-mono tabular-nums text-zinc-500">
                across {stats.openCount} open
              </span>
            </div>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Users className="h-4 w-4" />
          </div>
        </div>

        <div className="px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-zinc-400">
              {user?.role === 'EMPLOYEE' ? 'Active Enrollments' : 'Role Access'}
            </p>
            <p className="mt-1 text-xl font-semibold font-mono tabular-nums text-zinc-50">
              {user?.role === 'EMPLOYEE' ? stats.enrolledCount : 'TRAINER'}
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04] border border-white/[0.08] text-zinc-300">
            <CheckCircle2 className="h-4 w-4" />
          </div>
        </div>
      </GlassSurface>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, topic, or trainer..."
            className="glass-input w-full rounded-lg pl-10 pr-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
        </div>

        <div className="glass-panel inline-flex items-center gap-1 rounded-lg p-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                statusFilter === f
                  ? 'bg-white/[0.09] text-zinc-50 border border-white/[0.14] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]'
                  : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Program Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="glass-card h-64 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <GlassSurface elevation="panel" className="rounded-xl border-dashed p-12 text-center">
          <p className="text-sm text-zinc-400">
            No training programs match your current filter.
          </p>
        </GlassSurface>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((training) => (
            <TrainingCard
              key={training._id}
              training={training}
              role={user?.role}
              currentUserId={user?._id}
              onEnroll={handleEnroll}
              onWithdraw={handleWithdraw}
              onManageRoster={setRosterTraining}
              busyId={busyId}
            />
          ))}
        </div>
      )}

      <RosterDrawer
        training={rosterTraining}
        onClose={() => setRosterTraining(null)}
        onUpdated={fetchTrainings}
      />
    </div>
  );
}
