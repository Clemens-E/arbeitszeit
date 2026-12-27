// Run: node test.mjs
process.env.TZ = 'Europe/Berlin';
import assert from 'node:assert/strict';
import { minutes, workedMs, pause, resume, finish, period, isoWeek, fromForm, mergeBackup } from './logic.js';

const at = s => +new Date(s);

// 09:00–12:00 with a 15 minute pause
let run = { start: at('2026-12-21T09:00:20'), pausedMs: 0, pausedAt: null };
run = pause(run, at('2026-12-21T10:00:20'));
assert.equal(workedMs(run, at('2026-12-21T10:10:00')), 3_600_000);
run = resume(run, at('2026-12-21T10:15:20'));
let e = finish(run, at('2026-12-21T12:00:40'));
assert.deepEqual(e, { start: at('2026-12-21T09:00'), end: at('2026-12-21T12:00'), pause: 15 });
assert.equal(minutes(e), 165);

// stopping during a pause ends at the pause start
e = finish(pause({ start: at('2026-12-21T09:00'), pausedMs: 0, pausedAt: null }, at('2026-12-21T10:00')), at('2026-12-21T18:00'));
assert.equal(minutes(e), 60);

// pause never exceeds the entry
e = finish({ start: at('2026-12-21T09:00:00'), pausedMs: 50_000, pausedAt: null }, at('2026-12-21T09:00:55'));
assert.equal(minutes(e), 0);

// Sunday belongs to the week that began on Monday; month rolls over the year
assert.equal(+period('week', new Date('2026-12-27T23:59')).from, at('2026-12-21T00:00'));
assert.equal(+period('month', new Date('2026-12-27T12:00')).to, at('2027-01-01T00:00'));
assert.equal(isoWeek(new Date(2026, 11, 21)), 52);
assert.equal(isoWeek(new Date(2026, 11, 28)), 53);
assert.equal(isoWeek(new Date(2027, 0, 4)), 1);

// overnight, including the hour lost to daylight saving
assert.equal(minutes(fromForm('2026-12-21', '22:00', '01:30', '30').entry), 180);
assert.equal(minutes(fromForm('2026-03-28', '22:00', '03:00', '').entry), 240);
assert.equal(fromForm('2026-12-21', '09:00', '09:00', '0'), null);
assert.equal(fromForm('2026-12-21', '09:00', '10:00', '60'), null);
assert.equal(fromForm('', '09:00', '10:00', '0'), null);

// backup merge
const a = { id: 'a', start: 0, end: 60_000, pause: 0 }, b = { ...a, id: 'b' };
assert.deepEqual(mergeBackup([a], JSON.stringify({ entries: [a, b] })), [a, b]);
assert.throws(() => mergeBackup([a], '{"entries":[{"id":"x"}]}'));
assert.throws(() => mergeBackup([a], 'nope'));

console.log('ok');
