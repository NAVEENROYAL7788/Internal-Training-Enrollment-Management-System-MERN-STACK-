import { Check } from 'lucide-react';

export function StatusBadge({ status }) {
  if (status === 'OPEN') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase text-sky-300 backdrop-blur-md">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-400" />
        </span>
        Open
      </span>
    );
  }

  if (status === 'FILLING_FAST') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase text-amber-300 backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
        Filling Fast
      </span>
    );
  }

  if (status === 'ENROLLED') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase text-emerald-300 backdrop-blur-md">
        <Check className="h-3 w-3 text-emerald-300" />
        Enrolled
      </span>
    );
  }

  if (status === 'FULL') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase text-rose-300 backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
        Session Full
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/25 bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase text-indigo-200 backdrop-blur-md">
      <span className="h-1.5 w-1.5 rounded-full bg-indigo-300" />
      Completed
    </span>
  );
}
