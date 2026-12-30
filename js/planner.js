// Pure planning logic for the long-weekend planner. No DOM, so it can be tested with Node.
// Dates are handled as UTC midnight to avoid daylight-saving surprises.

const DAY = 86400000;

export const toISO = (t) => new Date(t).toISOString().slice(0, 10);
export const fromISO = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));

/**
 * @param {object} o
 * @param {number} o.year            target year (leave days must fall in it)
 * @param {Map<string,string>} o.holidays  ISO date -> holiday name (may include neighbouring years)
 * @param {number[]} o.weekend       weekday numbers that are days off (0 = Sunday … 6 = Saturday)
 * @param {number} o.budget          leave days available
 * @param {number} [o.maxLeave=9]    most leave days one break may use
 * @param {number} [o.minRatio=2]    days off per leave day, at least
 * @param {Set<string>} [o.tentative] ISO dates whose holiday may still move (lunar calendars)
 */
export function plan({ year, holidays, weekend, budget, maxLeave = 9, minRatio = 2, tentative = new Set() }) {
  const start = Date.UTC(year, 0, 1) - 16 * DAY;
  const end = Date.UTC(year, 11, 31) + 16 * DAY;
  const days = [];
  for (let t = start; t <= end; t += DAY) {
    const iso = toISO(t);
    const wd = new Date(t).getUTCDay();
    const isWeekend = weekend.includes(wd);
    const holiday = holidays.get(iso) || null;
    days.push({ t, iso, wd, isWeekend, holiday, tentative: !!holiday && tentative.has(iso), off: isWeekend || !!holiday, inYear: new Date(t).getUTCFullYear() === year });
  }
  const n = days.length;

  // Every window that starts and ends on a day off, bridged by a few workdays.
  const candidates = [];
  for (let a = 1; a < n - 1; a++) {
    if (!days[a].off || days[a - 1].off) continue; // start of a run of days off
    let leave = 0;
    let weekdayHolidays = 0;
    let leaveOutsideYear = false;
    for (let b = a; b < n - 1 && b - a < 31; b++) {
      const d = days[b];
      if (!d.off) {
        leave++;
        if (!d.inYear) leaveOutsideYear = true;
      } else if (d.holiday && !d.isWeekend) weekdayHolidays++;
      if (leave > maxLeave) break;
      if (!d.off || days[b + 1].off) continue; // must end at the end of a run of days off
      if (leaveOutsideYear || weekdayHolidays === 0) continue;
      const total = b - a + 1;
      if (leave === 0) {
        if (total >= 3 && days.slice(a, b + 1).some((x) => x.inYear)) candidates.push(window(days, a, b, 0));
        continue;
      }
      if (total / leave >= minRatio) candidates.push(window(days, a, b, leave));
    }
  }

  const free = dedupe(candidates.filter((c) => c.leave === 0)).filter((c) => !candidates.some((o) => o.leave === 0 && o !== c && o.a <= c.a && o.b >= c.b && o.total > c.total));

  // Best value first; keep only breaks that don't overlap a better one.
  const paid = candidates
    .filter((c) => c.leave > 0)
    .sort((x, y) => y.ratio - x.ratio || y.total - x.total || x.a - y.a);
  const deals = [];
  for (const c of paid) {
    const clash = deals.find((d) => c.a <= d.b && c.b >= d.a);
    if (!clash) deals.push(c);
    else if (!clash.alt && c.leave === clash.leave && c.total === clash.total) clash.alt = c;
  }

  // The plan: best deals until the budget runs out.
  let used = 0;
  let daysOff = 0;
  for (const d of deals) {
    if (used + d.leave <= budget) {
      d.inPlan = true;
      used += d.leave;
      daysOff += d.total;
    }
  }

  deals.sort((x, y) => x.a - y.a);
  return { deals, free: free.sort((x, y) => x.a - y.a), used, daysOff, budget };
}

function window(days, a, b, leave) {
  const span = days.slice(a, b + 1);
  const names = [...new Set(span.filter((d) => d.holiday && !d.isWeekend).map((d) => d.holiday))];
  return {
    a,
    b,
    from: span[0].iso,
    to: span[span.length - 1].iso,
    leave,
    total: span.length,
    ratio: leave ? span.length / leave : Infinity,
    names,
    tentative: span.some((d) => d.tentative && !d.isWeekend),
    leaveDays: span.filter((d) => !d.off).map((d) => d.iso),
    days: span.map((d) => ({ iso: d.iso, wd: d.wd, kind: d.holiday && !d.isWeekend ? 'holiday' : d.off ? 'weekend' : 'leave', holiday: d.holiday, tentative: d.tentative })),
  };
}

function dedupe(list) {
  const seen = new Set();
  return list.filter((c) => (seen.has(c.from + c.to) ? false : seen.add(c.from + c.to)));
}

/** iCalendar file with one all-day event per break. */
export function toICS(breaks, { title = 'Long weekend', leaveWord = 'leave days' } = {}) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const d = (iso) => iso.replace(/-/g, '');
  const next = (iso) => toISO(fromISO(iso) + DAY);
  const esc = (s) => s.replace(/[\\,;]/g, (m) => '\\' + m).replace(/\n/g, '\\n');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//abitofalles.com//holidays//EN', 'CALSCALE:GREGORIAN'];
  for (const b of breaks) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${d(b.from)}-${d(b.to)}@abitofalles.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${d(b.from)}`,
      `DTEND;VALUE=DATE:${d(next(b.to))}`,
      `SUMMARY:${esc(`${title}${b.names.length ? ': ' + b.names.join(', ') : ''}`)}`,
      `DESCRIPTION:${esc(`${b.total} days off, ${b.leave} ${leaveWord}: ${b.leaveDays.join(', ')}`)}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT'
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}
