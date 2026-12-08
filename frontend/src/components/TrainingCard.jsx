import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle2, Clock, Code2, Compass, Lock, Shield, Users } from 'lucide-react';
import { CapacityBar } from './CapacityBar';
import { StatusBadge } from './StatusBadge';
import { Button } from './ui/Button';
import {
  formatDateRange,
  getEffectiveStatus,
  getInitials,
  getProgramCategory,
  getScheduledHours,
} from '../utils/trainingHelpers';

const CATEGORY_MESH = {
  Engineering: {
    banner:
      'radial-gradient(circle at 18% 25%, rgba(56, 189, 248, 0.35), transparent 55%), radial-gradient(circle at 85% 75%, rgba(99, 102, 241, 0.42), transparent 60%), linear-gradient(135deg, rgba(15, 23, 42, 0.9), rgba(30, 27, 75, 0.85))',
    ring: 'from-sky-400 to-indigo-500',
    tag: 'border-sky-400/30 bg-sky-500/10 text-sky-300',
    Icon: Code2,
  },
  'Security & Cloud': {
    banner:
      'radial-gradient(circle at 20% 25%, rgba(168, 85, 247, 0.4), transparent 55%), radial-gradient(circle at 82% 75%, rgba(236, 72, 153, 0.28), transparent 60%), linear-gradient(135deg, rgba(24, 16, 48, 0.92), rgba(46, 16, 101, 0.85))',
    ring: 'from-violet-400 to-fuchsia-500',
    tag: 'border-violet-400/30 bg-violet-500/10 text-violet-300',
    Icon: Shield,
  },
  Leadership: {
    banner:
      'radial-gradient(circle at 18% 25%, rgba(245, 158, 11, 0.36), transparent 55%), radial-gradient(circle at 84% 75%, rgba(244, 63, 94, 0.28), transparent 60%), linear-gradient(135deg, rgba(38, 22, 18, 0.92), rgba(69, 26, 26, 0.85))',
    ring: 'from-amber-400 to-rose-500',
    tag: 'border-amber-400/30 bg-amber-500/10 text-amber-300',
    Icon: Compass,
  },
};

export function TrainingCard({
  training,
  programCode,
  role,
  currentUserId,
  onSelect,
  onEnroll,
  onWithdraw,
  onManageRoster,
  busyId,
}) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--y', `${e.clientY - rect.top}px`);
  };

  const isEmployee = role === 'EMPLOYEE';
  const isOwnerTrainer =
    role === 'TRAINER' && training.trainer_id?._id === currentUserId;
  const myEnrollment = training.my_enrollment;
  const isEnrolled = Boolean(myEnrollment);
  const isBusy = busyId === training._id;

  const canEnroll =
    isEmployee &&
    !isEnrolled &&
    training.status === 'OPEN' &&
    training.enrolled_count < training.seat_limit;

  const effectiveStatus = getEffectiveStatus(training);
  const displayStatus =
    isEnrolled && training.status !== 'COMPLETED'
      ? myEnrollment.status
      : effectiveStatus;

  const category = getProgramCategory(training);
  const mesh = CATEGORY_MESH[category] || CATEGORY_MESH.Engineering;
  const CategoryIcon = mesh.Icon;
  const trainerName = training.trainer_id?.full_name || 'Assigned Trainer';
  const hours = getScheduledHours(training.start_date, training.end_date);

  return (
    <motion.div
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.22 }}
      onMouseMove={handleMouseMove}
      onClick={() => onSelect && onSelect(training, programCode)}
      className="glass-card cursor-pointer group relative flex flex-col justify-between rounded-2xl overflow-hidden"
    >
      {/* Interactive Indigo-Violet Mouse Spotlight */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
        style={{
          background:
            'radial-gradient(300px circle at var(--x, 50%) var(--y, 50%), rgba(129, 140, 248, 0.14), transparent 80%)',
        }}
      />

      {/* Top Generative Mesh Banner (h-20) */}
      <div
        className="relative h-20 w-full px-4 pt-3.5 pb-3 flex flex-col justify-between border-b border-indigo-400/15 overflow-hidden"
        style={{ background: mesh.banner }}
      >
        {/* Subtle geometric dot overlay inside banner */}
        <div
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
            backgroundSize: '14px 14px',
          }}
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="font-mono tabular-nums text-[11px] font-semibold text-white bg-[#060812]/55 border border-white/15 backdrop-blur-md rounded-md px-2 py-0.5">
            {programCode}
          </span>
          <StatusBadge status={displayStatus} />
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium backdrop-blur-md ${mesh.tag}`}
          >
            <CategoryIcon className="h-3 w-3" />
            {category}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-mono tabular-nums text-slate-300 bg-[#060812]/45 border border-white/10 rounded-md px-1.5 py-0.5">
            <Clock className="h-2.5 w-2.5 text-sky-300" />
            {hours}h
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="relative z-10 p-5 flex-1 flex flex-col justify-between">
        <div className="space-y-3.5">
          <div>
            <h3 className="text-[15px] font-semibold text-white leading-snug group-hover:text-sky-300 transition-colors">
              {training.title}
            </h3>
            <p className="mt-1.5 text-sm text-slate-400 line-clamp-2 leading-relaxed">
              {training.description}
            </p>
          </div>

          {/* Gradient-ringed trainer initials avatar + schedule dates */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="inline-flex items-center gap-2 text-xs text-slate-200">
              <span
                className={`p-[1.5px] rounded-full bg-gradient-to-br ${mesh.ring}`}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0D1124] text-[10px] font-semibold text-white">
                  {getInitials(trainerName)}
                </span>
              </span>
              <span className="truncate max-w-[135px]">{trainerName}</span>
            </div>

            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[11px] text-slate-300 bg-indigo-950/50 border border-indigo-400/15 rounded-lg px-2 py-1">
              <Calendar className="h-3 w-3 text-sky-400" />
              {formatDateRange(training.start_date, training.end_date)}
            </span>
          </div>
        </div>

        <div
          className="mt-5 space-y-4 pt-4 border-t border-indigo-400/15"
          onClick={(e) => e.stopPropagation()}
        >
          <CapacityBar
            enrolledCount={training.enrolled_count}
            seatLimit={training.seat_limit}
          />

          {isEmployee && (
            <div className="flex items-center gap-2">
              {isEnrolled ? (
                myEnrollment.status === 'COMPLETED' ? (
                  <div className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-500/15 border border-indigo-400/25 py-2 text-xs font-medium text-indigo-200">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Completed
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    fullWidth
                    loading={isBusy}
                    onClick={() => onWithdraw(myEnrollment._id, training._id)}
                  >
                    {isBusy ? 'Processing...' : 'Withdraw Enrollment'}
                  </Button>
                )
              ) : canEnroll ? (
                <Button
                  variant="primary"
                  fullWidth
                  loading={isBusy}
                  onClick={() => onEnroll(training._id)}
                >
                  {isBusy ? 'Enrolling...' : 'Enroll Now'}
                </Button>
              ) : (
                <Button
                  variant="glass"
                  fullWidth
                  disabled
                  leftIcon={<Lock className="h-3.5 w-3.5" />}
                  className="text-slate-500"
                >
                  {training.status === 'COMPLETED' ? 'Program Completed' : 'Session Full'}
                </Button>
              )}
            </div>
          )}

          {isOwnerTrainer && (
            <Button
              variant="glass"
              fullWidth
              leftIcon={<Users className="h-3.5 w-3.5 text-sky-400" />}
              onClick={() => onManageRoster(training)}
            >
              Manage Roster ({training.enrolled_count})
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
