const STATUS_STYLES = {
  OPEN: {
    pill: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
    dot: 'bg-emerald-400',
    label: 'Open',
  },
  FULL: {
    pill: 'bg-rose-500/10 text-rose-300 border-rose-500/25',
    dot: 'bg-rose-400',
    label: 'Full',
  },
  COMPLETED: {
    pill: 'bg-slate-500/15 text-slate-300 border-slate-500/25',
    dot: 'bg-slate-400',
    label: 'Completed',
  },
  ENROLLED: {
    pill: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
    dot: 'bg-indigo-400',
    label: 'Enrolled',
  },
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.OPEN;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase ${style.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}
