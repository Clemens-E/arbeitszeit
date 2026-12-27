// Entry:   { id, start, end, pause }   start/end in epoch ms, whole minutes; pause in minutes
// Running: { start, pausedMs, pausedAt }   pausedAt is null while working

const MIN = 60_000;
const floorMin = ms => Math.floor(ms / MIN) * MIN;

export const minutes = e => (e.end - e.start) / MIN - e.pause;

export const workedMs = (run, now) => (run.pausedAt ?? now) - run.start - run.pausedMs;

export const pause = (run, now) => ({ ...run, pausedAt: now });

export const resume = (run, now) => ({
  ...run,
  pausedMs: run.pausedMs + now - run.pausedAt,
  pausedAt: null,
});

// Stopping during a pause ends the entry at the moment the pause began.
export function finish(run, now) {
  const start = floorMin(run.start);
  const end = floorMin(run.pausedAt ?? now);
  const paused = Math.min(Math.round(run.pausedMs / MIN), (end - start) / MIN);
  return { start, end, pause: paused };
}

// Half-open range [from, to); weeks start on Monday.
export function period(kind, date) {
  const y = date.getFullYear(), m = date.getMonth(), d = date.getDate();
  if (kind === 'month') return { from: new Date(y, m, 1), to: new Date(y, m + 1, 1) };
  const monday = d - (date.getDay() + 6) % 7;
  return { from: new Date(y, m, monday), to: new Date(y, m, monday + 7) };
}

// ISO 8601: a week belongs to the year that contains its Thursday.
export function isoWeek(monday) {
  const thursday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 3);
  const dayOfYear = Math.round((Date.UTC(thursday.getFullYear(), thursday.getMonth(), thursday.getDate())
    - Date.UTC(thursday.getFullYear(), 0, 1)) / 86_400_000);
  return Math.floor(dayOfYear / 7) + 1;
}

// An end time earlier than the start time means the shift ran past midnight.
// Returns null when the input does not describe a shift with working time.
export function fromForm(date, startTime, endTime, pauseMinutes) {
  const start = new Date(`${date}T${startTime}`);
  const end = new Date(`${date}T${endTime}`);
  const overnight = end < start;
  if (overnight) end.setDate(end.getDate() + 1);
  const entry = { start: +start, end: +end, pause: Number(pauseMinutes) };
  if (!Number.isInteger(entry.pause) || entry.pause < 0 || !(minutes(entry) > 0)) return null;
  return { entry, overnight };
}

// Merges a backup by id, so entries that exist only on the device are kept.
export function mergeBackup(entries, text) {
  const imported = JSON.parse(text).entries;
  const valid = e => typeof e?.id === 'string' && [e.start, e.end, e.pause].every(Number.isFinite)
    && e.pause >= 0 && minutes(e) >= 0;
  if (!Array.isArray(imported) || !imported.every(valid)) throw new Error('invalid backup');
  const clean = imported.map(({ id, start, end, pause }) => ({ id, start, end, pause }));
  return [...new Map([...entries, ...clean].map(e => [e.id, e])).values()];
}
