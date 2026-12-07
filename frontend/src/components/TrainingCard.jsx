import { motion } from 'framer-motion';
import { Calendar, CheckCircle2, Lock, Users } from 'lucide-react';
import { CapacityBar } from './CapacityBar';
import { StatusBadge } from './StatusBadge';
import { Button } from './ui/Button';
import { GlassSurface } from './ui/GlassSurface';

function formatDateRange(start, end) {
  const opts = { month: 'short', day: 'numeric' };
  const s = new Date(start).toLocaleDateString('en-US', opts);
  const e = new Date(end).toLocaleDateString('en-US', opts);
  return `${s} – ${e}`;
}

function getInitials(name) {
  if (!name) return 'TR';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

function inferTopicTag(training) {
  const text = `${training.title} ${training.trainer_id?.department || ''}`.toLowerCase();
  if (text.includes('security') || text.includes('kubernetes') || text.includes('zero-trust')) {
    return 'Security';
  }
  if (text.includes('react') || text.includes('frontend')) {
    return 'Frontend';
  }
  if (text.includes('ai') || text.includes('rag') || text.includes('llm')) {
    return 'AI / ML';
  }
  if (text.includes('mongo') || text.includes('schema') || text.includes('data')) {
    return 'Database';
  }
  if (text.includes('distributed') || text.includes('event') || text.includes('platform')) {
    return 'Architecture';
  }
  return training.trainer_id?.department || 'Engineering';
}

export function TrainingCard({
  training,
  role,
  currentUserId,
  onEnroll,
  onWithdraw,
  onManageRoster,
  busyId,
}) {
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

  // Single top-left status badge (avoids duplicate COMPLETED badges)
  const displayStatus =
    isEnrolled && training.status !== 'COMPLETED'
      ? myEnrollment.status
      : training.status;

  const topicTag = inferTopicTag(training);
  const trainerName = training.trainer_id?.full_name || 'Assigned Trainer';

  return (
    <GlassSurface
      as={motion.div}
      elevation="card"
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className="group relative flex flex-col justify-between rounded-xl p-5 overflow-hidden"
    >
      <div className="space-y-3.5">
        {/* Top row: single status badge left + subtle topic tag right */}
        <div className="flex items-center justify-between gap-3">
          <StatusBadge status={displayStatus} />
          <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] font-medium text-zinc-400">
            {topicTag}
          </span>
        </div>

        <div>
          <h3 className="text-[15px] font-semibold text-zinc-50 leading-snug group-hover:text-white transition-colors">
            {training.title}
          </h3>
          <p className="mt-1.5 text-sm text-zinc-400 line-clamp-2 leading-relaxed">
            {training.description}
          </p>
        </div>

        {/* Trainer circular initials avatar + tabular-nums date range */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="inline-flex items-center gap-2 text-xs text-zinc-300">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 border border-white/[0.12] text-[10px] font-semibold text-zinc-200">
              {getInitials(trainerName)}
            </span>
            <span>{trainerName}</span>
          </div>

          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-[11px] text-zinc-400">
            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
            {formatDateRange(training.start_date, training.end_date)}
          </span>
        </div>
      </div>

      <div className="mt-5 space-y-4 pt-4 border-t border-white/[0.07]">
        <CapacityBar
          enrolledCount={training.enrolled_count}
          seatLimit={training.seat_limit}
        />

        {isEmployee && (
          <div className="flex items-center gap-2">
            {isEnrolled ? (
              myEnrollment.status === 'COMPLETED' ? (
                <div className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 py-2 text-xs font-medium text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Completed
                </div>
              ) : (
                <Button
                  variant="glass"
                  fullWidth
                  loading={isBusy}
                  onClick={() => onWithdraw(myEnrollment._id, training._id)}
                  className="hover:bg-rose-500/10 hover:text-rose-300 hover:border-rose-500/30"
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
                className="text-zinc-500"
              >
                {training.status === 'COMPLETED' ? 'Program Completed' : 'Seats Full'}
              </Button>
            )}
          </div>
        )}

        {isOwnerTrainer && (
          <Button
            variant="glass"
            fullWidth
            leftIcon={<Users className="h-3.5 w-3.5 text-zinc-300" />}
            onClick={() => onManageRoster(training)}
          >
            Manage Roster ({training.enrolled_count})
          </Button>
        )}
      </div>
    </GlassSurface>
  );
}
