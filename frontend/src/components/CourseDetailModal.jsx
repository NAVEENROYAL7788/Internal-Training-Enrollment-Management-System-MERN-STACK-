import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CheckCircle2, Clock, Code2, Compass, Lock, Mail, Shield, Users, X } from 'lucide-react';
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
      'radial-gradient(circle at 18% 25%, rgba(56, 189, 248, 0.35), transparent 55%), radial-gradient(circle at 85% 75%, rgba(99, 102, 241, 0.42), transparent 60%), linear-gradient(135deg, rgba(15, 23, 42, 0.92), rgba(30, 27, 75, 0.88))',
    tag: 'border-sky-400/30 bg-sky-500/15 text-sky-300',
    Icon: Code2,
  },
  'Security & Cloud': {
    banner:
      'radial-gradient(circle at 20% 25%, rgba(168, 85, 247, 0.4), transparent 55%), radial-gradient(circle at 82% 75%, rgba(236, 72, 153, 0.28), transparent 60%), linear-gradient(135deg, rgba(24, 16, 48, 0.94), rgba(46, 16, 101, 0.88))',
    tag: 'border-violet-400/30 bg-violet-500/15 text-violet-300',
    Icon: Shield,
  },
  Leadership: {
    banner:
      'radial-gradient(circle at 18% 25%, rgba(245, 158, 11, 0.36), transparent 55%), radial-gradient(circle at 84% 75%, rgba(244, 63, 94, 0.28), transparent 60%), linear-gradient(135deg, rgba(38, 22, 18, 0.94), rgba(69, 26, 26, 0.88))',
    tag: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
    Icon: Compass,
  },
};

export function CourseDetailModal({
  training,
  programCode,
  role,
  currentUserId,
  onClose,
  onEnroll,
  onWithdraw,
  onManageRoster,
  busyId,
}) {
  if (!training) return null;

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
  const category = getProgramCategory(training);
  const mesh = CATEGORY_MESH[category] || CATEGORY_MESH.Engineering;
  const CategoryIcon = mesh.Icon;
  const hours = getScheduledHours(training.start_date, training.end_date);
  const trainerName = training.trainer_id?.full_name || 'Assigned Trainer';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#04060E]/80 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 14 }}
          transition={{ type: 'spring', damping: 28, stiffness: 340 }}
          className="relative z-10 w-full max-w-2xl rounded-2xl border border-indigo-400/25 bg-[#0D1124]/95 backdrop-blur-2xl shadow-[inset_0_1px_0_0_rgba(199,210,254,0.14),0_28px_70px_-16px_rgba(0,0,0,0.9)] overflow-hidden"
        >
          {/* Generative Mesh Modal Header */}
          <div
            className="relative px-6 py-5 border-b border-indigo-400/20"
            style={{ background: mesh.banner }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono tabular-nums text-xs font-semibold text-white bg-[#060812]/60 border border-white/15 rounded-md px-2 py-0.5">
                    {programCode}
                  </span>
                  <StatusBadge status={effectiveStatus} />
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${mesh.tag}`}
                  >
                    <CategoryIcon className="h-3 w-3" />
                    {category}
                  </span>
                  {isEnrolled && <StatusBadge status={myEnrollment.status} />}
                </div>
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
                  {training.title}
                </h2>
              </div>

              <button
                onClick={onClose}
                className="rounded-lg border border-white/15 bg-[#060812]/50 p-2 text-slate-300 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-7">
            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-indigo-300/80">
                Program Overview & Syllabus
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">{training.description}</p>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-indigo-400/15 bg-indigo-950/35 p-3.5 flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-semibold text-white">
                  {getInitials(trainerName)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{trainerName}</p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {training.trainer_id?.department || 'Instructor'}
                  </p>
                  {training.trainer_id?.email && (
                    <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-mono text-slate-400 truncate">
                      <Mail className="h-3 w-3 text-sky-400" />
                      {training.trainer_id.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-indigo-400/15 bg-indigo-950/35 p-3.5 flex flex-col justify-center gap-1.5">
                <div className="flex items-center gap-2 text-xs text-slate-200 font-mono tabular-nums">
                  <Calendar className="h-3.5 w-3.5 text-sky-400" />
                  <span>{formatDateRange(training.start_date, training.end_date)}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-indigo-400" />
                  <span>{hours} scheduled hours</span>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-indigo-400/15 bg-indigo-950/35 p-4">
              <CapacityBar
                enrolledCount={training.enrolled_count}
                seatLimit={training.seat_limit}
              />
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-indigo-400/15">
              <Button variant="glass" onClick={onClose}>
                Close
              </Button>

              {isEmployee && (
                <>
                  {isEnrolled ? (
                    myEnrollment.status === 'COMPLETED' ? (
                      <div className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/15 border border-indigo-400/25 px-4 py-2 text-xs font-medium text-indigo-200">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Completed
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        loading={isBusy}
                        onClick={() => onWithdraw(myEnrollment._id, training._id)}
                      >
                        {isBusy ? 'Withdrawing...' : 'Withdraw Enrollment'}
                      </Button>
                    )
                  ) : canEnroll ? (
                    <Button
                      variant="primary"
                      loading={isBusy}
                      onClick={() => onEnroll(training._id)}
                    >
                      {isBusy ? 'Enrolling...' : 'Enroll Now'}
                    </Button>
                  ) : (
                    <Button
                      variant="glass"
                      disabled
                      leftIcon={<Lock className="h-3.5 w-3.5" />}
                    >
                      {training.status === 'COMPLETED' ? 'Program Completed' : 'Session Full'}
                    </Button>
                  )}
                </>
              )}

              {isOwnerTrainer && (
                <Button
                  variant="primary"
                  leftIcon={<Users className="h-3.5 w-3.5" />}
                  onClick={() => {
                    onClose();
                    onManageRoster(training);
                  }}
                >
                  Manage Roster ({training.enrolled_count})
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
