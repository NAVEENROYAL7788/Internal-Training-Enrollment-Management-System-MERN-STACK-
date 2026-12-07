import { motion } from 'framer-motion';

export function CapacityBar({ enrolledCount, seatLimit }) {
  const ratio = seatLimit > 0 ? Math.min(1, enrolledCount / seatLimit) : 0;
  const pct = Math.round(ratio * 100);
  const remaining = Math.max(0, seatLimit - enrolledCount);

  // emerald = open, amber = almost full (>= 80%), rose = full
  let barClass = 'bg-emerald-400';
  if (ratio >= 1) {
    barClass = 'bg-rose-500';
  } else if (ratio >= 0.8) {
    barClass = 'bg-amber-400';
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-zinc-400">Seat Capacity</span>
        <div className="flex items-center gap-2 font-mono tabular-nums">
          <span className="text-zinc-100 font-medium">
            {enrolledCount}/{seatLimit}
          </span>
          <span className="text-[11px] text-zinc-500">
            {remaining === 0 ? '0 left' : `${remaining} left`}
          </span>
        </div>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className={`h-full rounded-full ${barClass}`}
        />
      </div>
    </div>
  );
}
