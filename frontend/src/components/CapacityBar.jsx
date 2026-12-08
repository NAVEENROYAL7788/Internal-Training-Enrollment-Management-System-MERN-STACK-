import { motion } from 'framer-motion';

export function CapacityBar({ enrolledCount, seatLimit }) {
  const ratio = seatLimit > 0 ? Math.min(1, enrolledCount / seatLimit) : 0;
  const pct = Math.round(ratio * 100);
  const remaining = Math.max(0, seatLimit - enrolledCount);
  const remainingRatio = seatLimit > 0 ? remaining / seatLimit : 0;

  let barClass =
    'bg-gradient-to-r from-sky-400 via-indigo-500 to-violet-500 shadow-[0_0_14px_rgba(99,102,241,0.55)]';
  if (remaining === 0 || ratio >= 1) {
    barClass =
      'bg-gradient-to-r from-rose-500 to-pink-500 shadow-[0_0_14px_rgba(244,63,94,0.55)]';
  } else if (remainingRatio < 0.25) {
    barClass =
      'bg-gradient-to-r from-amber-400 to-orange-500 shadow-[0_0_14px_rgba(245,158,11,0.5)]';
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-400">Seat Capacity</span>
        <span className="font-mono tabular-nums text-slate-300">
          <span className="font-semibold text-white">
            {enrolledCount} / {seatLimit}
          </span>
          <span className="mx-1.5 text-slate-600">•</span>
          <span className="text-slate-400">
            {remaining === 0 ? '0 left' : `${remaining} left`}
          </span>
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-indigo-950/70 border border-indigo-400/15 p-[1px]">
        <motion.div
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className={`h-full rounded-full ${barClass}`}
        />
      </div>
    </div>
  );
}
