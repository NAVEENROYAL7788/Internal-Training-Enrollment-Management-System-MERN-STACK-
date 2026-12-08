export function getInitials(name) {
  if (!name) return 'TR';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export function formatDateRange(start, end) {
  const opts = { month: 'short', day: 'numeric' };
  const s = new Date(start).toLocaleDateString('en-US', opts);
  const e = new Date(end).toLocaleDateString('en-US', opts);
  return `${s} – ${e}`;
}

export function getProgramCode(training, index = 0) {
  if (training?.code) return training.code;
  const num = 101 + index;
  return `PRG-${num}`;
}

export function getProgramCategory(training) {
  const text = `${training?.title || ''} ${training?.description || ''} ${
    training?.trainer_id?.department || ''
  }`.toLowerCase();

  if (
    text.includes('security') ||
    text.includes('cloud') ||
    text.includes('kubernetes') ||
    text.includes('zero-trust')
  ) {
    return 'Security & Cloud';
  }
  if (
    text.includes('leadership') ||
    text.includes('management') ||
    text.includes('product') ||
    text.includes('communication')
  ) {
    return 'Leadership';
  }
  return 'Engineering';
}

export function getEffectiveStatus(training) {
  if (!training) return 'OPEN';
  if (training.status === 'COMPLETED') return 'COMPLETED';
  const remaining = Math.max(0, training.seat_limit - training.enrolled_count);
  if (training.status === 'FULL' || remaining === 0) return 'FULL';
  if (training.seat_limit > 0 && remaining / training.seat_limit < 0.25) {
    return 'FILLING_FAST';
  }
  return 'OPEN';
}

export function getScheduledHours(startDate, endDate) {
  const s = new Date(startDate).getTime();
  const e = new Date(endDate).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e < s) return 4;
  const days = Math.max(1, Math.round((e - s) / 86400000) + 1);
  return days * 4;
}
