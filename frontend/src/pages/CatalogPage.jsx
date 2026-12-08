import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Clock, GraduationCap, Search, Sparkles, Users } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TrainingCard } from '../components/TrainingCard';
import { RosterDrawer } from '../components/RosterDrawer';
import { CourseDetailModal } from '../components/CourseDetailModal';
import {
  getProgramCategory,
  getProgramCode,
  getScheduledHours,
} from '../utils/trainingHelpers';

const CATEGORY_TABS = [
  'All Programs',
  'Engineering',
  'Security & Cloud',
  'Leadership',
  'My Enrollments',
];

export function CatalogPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All Programs');
  const [openSeatsOnly, setOpenSeatsOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [selectedCode, setSelectedCode] = useState('PRG-101');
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
      window.dispatchEvent(new Event('fsd32:enrollments-changed'));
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
      window.dispatchEvent(new Event('fsd32:enrollments-changed'));
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not withdraw', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const codedTrainings = useMemo(() => {
    return trainings.map((t, idx) => ({
      ...t,
      _programCode: getProgramCode(t, idx),
    }));
  }, [trainings]);

  const filtered = useMemo(() => {
    return codedTrainings.filter((t) => {
      if (activeTab === 'My Enrollments') {
        if (!t.my_enrollment) return false;
      } else if (activeTab !== 'All Programs') {
        if (getProgramCategory(t) !== activeTab) return false;
      }

      if (openSeatsOnly) {
        if (t.status !== 'OPEN' || t.enrolled_count >= t.seat_limit) return false;
      }

      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t._programCode.toLowerCase().includes(q) ||
        t.trainer_id?.full_name?.toLowerCase().includes(q)
      );
    });
  }, [codedTrainings, activeTab, openSeatsOnly, search]);

  const stats = useMemo(() => {
    const openCount = trainings.filter((t) => t.status === 'OPEN').length;
    const totalSeatsLeft = trainings.reduce(
      (acc, t) => acc + (t.status === 'OPEN' ? Math.max(0, t.seat_limit - t.enrolled_count) : 0),
      0
    );
    const activeEnrollments = trainings.filter(
      (t) => t.my_enrollment && t.my_enrollment.status === 'ENROLLED'
    );
    const totalHours = activeEnrollments.reduce(
      (acc, t) => acc + getScheduledHours(t.start_date, t.end_date),
      0
    );
    return {
      total: trainings.length,
      openCount,
      totalSeatsLeft,
      activeCount: activeEnrollments.length,
      totalHours,
    };
  }, [trainings]);

  const selectedCourse = useMemo(
    () => codedTrainings.find((t) => t._id === selectedCourseId) || null,
    [codedTrainings, selectedCourseId]
  );

  return (
    <div className="space-y-6">
      {/* Gradient-Bordered Hero Command Banner + 3 Bento Stat Tiles */}
      <div className="rounded-2xl p-[1px] bg-gradient-to-r from-indigo-500/35 via-violet-500/25 to-sky-500/30 shadow-[0_20px_50px_-20px_rgba(99,102,241,0.35)]">
        <div className="rounded-2xl bg-[#0D1124]/85 backdrop-blur-xl px-5 py-5 sm:px-7 sm:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-mono uppercase tracking-wider text-sky-300">
              <Sparkles className="h-3 w-3" />
              Internal Learning Catalog
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              SkillForge Training Programs
            </h1>
            <p className="text-sm text-slate-400 max-w-xl">
              Explore live engineering, cloud security, and leadership cohorts with real-time atomic seat availability.
            </p>
          </div>

          {/* 3 Compact Bento Stat Tiles */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-xl border border-indigo-400/20 bg-[#060812]/70 px-3.5 py-3 flex items-center gap-3 shadow-[inset_0_1px_0_0_rgba(199,210,254,0.08)]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/30 to-violet-500/30 border border-indigo-400/35 text-indigo-300 shadow-[0_0_18px_-4px_rgba(99,102,241,0.6)]">
                <BookOpen className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Programs</p>
                <p className="text-lg font-semibold font-mono tabular-nums text-white leading-tight">
                  {stats.total}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-indigo-400/20 bg-[#060812]/70 px-3.5 py-3 flex items-center gap-3 shadow-[inset_0_1px_0_0_rgba(199,210,254,0.08)]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/30 to-indigo-500/30 border border-sky-400/35 text-sky-300 shadow-[0_0_18px_-4px_rgba(56,189,248,0.55)]">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400">Open Seats</p>
                <p className="text-lg font-semibold font-mono tabular-nums text-white leading-tight">
                  {stats.totalSeatsLeft}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-indigo-400/20 bg-[#060812]/70 px-3.5 py-3 flex items-center gap-3 shadow-[inset_0_1px_0_0_rgba(199,210,254,0.08)]">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/30 to-teal-500/30 border border-emerald-400/35 text-emerald-300 shadow-[0_0_18px_-4px_rgba(16,185,129,0.5)]">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] text-slate-400">
                  {user?.role === 'EMPLOYEE' ? 'Enrolled' : 'Access'}
                </p>
                <p className="text-lg font-semibold font-mono tabular-nums text-white leading-tight">
                  {user?.role === 'EMPLOYEE' ? stats.activeCount : 'TRAINER'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Unified Floating Filter & Search Control Bar */}
      <div className="glass-panel rounded-2xl p-2.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1">
          {CATEGORY_TABS.filter(
            (tab) => tab !== 'My Enrollments' || user?.role === 'EMPLOYEE'
          ).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative rounded-xl px-3.5 py-2 text-xs font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="catalog-category-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500/25 to-violet-500/25 border border-indigo-400/40 shadow-[inset_0_1px_0_0_rgba(199,210,254,0.16)]"
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, title, trainer..."
              className="glass-input w-full rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          {/* Animated Open Seats Only Switch */}
          <button
            type="button"
            onClick={() => setOpenSeatsOnly((prev) => !prev)}
            className="inline-flex items-center justify-between sm:justify-center gap-2.5 rounded-xl border border-indigo-400/20 bg-[#060812]/60 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-indigo-400/40 transition-colors"
          >
            <span>Open seats only</span>
            <span
              className={`relative inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                openSeatsOnly
                  ? 'bg-gradient-to-r from-indigo-500 to-violet-500'
                  : 'bg-slate-700/80'
              }`}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className={`h-4 w-4 rounded-full bg-white shadow-sm ${
                  openSeatsOnly ? 'ml-auto' : 'mr-auto'
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Smooth popLayout Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="glass-card h-72 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl border-dashed p-12 text-center">
          <p className="text-sm text-slate-400">
            No training programs match your current filters.
          </p>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((training) => (
              <TrainingCard
                key={training._id}
                training={training}
                programCode={training._programCode}
                role={user?.role}
                currentUserId={user?._id}
                onSelect={(t, code) => {
                  setSelectedCourseId(t._id);
                  setSelectedCode(code);
                }}
                onEnroll={handleEnroll}
                onWithdraw={handleWithdraw}
                onManageRoster={setRosterTraining}
                busyId={busyId}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Centered Non-Overlapping Floating Summary Dock */}
      <AnimatePresence>
        {user?.role === 'EMPLOYEE' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 rounded-full border border-indigo-400/30 bg-[#0D1124]/90 backdrop-blur-2xl px-6 py-2.5 shadow-[0_16px_44px_-8px_rgba(0,0,0,0.85),0_0_24px_-6px_rgba(99,102,241,0.4)] flex items-center gap-5"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500/30 to-violet-500/30 border border-indigo-400/40 text-sky-300">
                <GraduationCap className="h-3.5 w-3.5" />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs text-slate-400">Active Programs:</span>
                <span className="text-xs font-semibold font-mono tabular-nums text-white">
                  {stats.activeCount}
                </span>
              </div>
            </div>

            <div className="h-4 w-px bg-indigo-400/20" />

            <div className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-sky-400" />
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs text-slate-400">Scheduled:</span>
                <span className="text-xs font-semibold font-mono tabular-nums text-sky-300">
                  {stats.totalHours} hrs
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Course Detail Modal */}
      <CourseDetailModal
        training={selectedCourse}
        programCode={selectedCode}
        role={user?.role}
        currentUserId={user?._id}
        onClose={() => setSelectedCourseId(null)}
        onEnroll={handleEnroll}
        onWithdraw={handleWithdraw}
        onManageRoster={setRosterTraining}
        busyId={busyId}
      />

      <RosterDrawer
        training={rosterTraining}
        onClose={() => setRosterTraining(null)}
        onUpdated={fetchTrainings}
      />
    </div>
  );
}
