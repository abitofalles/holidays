// Builds data/<COUNTRY>.json from the open date-holidays dataset (ISC + CC BY-SA 4.0).
// Only "public" holidays (days off by law) are kept. Run: npm run data
import Holidays from 'date-holidays';
import { writeFile, mkdir } from 'node:fs/promises';
import { MANUAL, DE_NAMES } from './manual-data.mjs';

const COUNTRIES = ['DE', 'AT', 'CH', 'GB', 'US', 'NL', 'BE', 'FR', 'ES', 'IT', 'PL', 'IE', 'PT', 'DK', 'SE', 'NO', 'LU', 'CA', 'AU', 'NZ', 'IN', 'AE', 'SA', 'TR', 'SG'];
// Usual weekend per country (0 = Sunday … 6 = Saturday). Everyone not listed: Saturday + Sunday.
const WEEKENDS = { SA: [5, 6] };
const YEARS = [2026, 2027, 2028];

const HOUR = 3600000;
const LUNAR = /(Muharram|Safar|Rabi|Jumada|Rajab|Sha.?ban|Ramadan|Shawwal|Dhu|chinese|^\d{4}-\d{2}-\d{2})/i;
// Lunar-calendar dates that may still move: always in Saudi Arabia (moon sighting),
// in Singapore only for years the government hasn't published yet.
const PUBLISHED = { SG: [2026, 2027] };
const isTentative = (cc, year, rule) => {
  if (!LUNAR.test(rule || '')) return false;
  if (cc === 'SA') return true;
  if (cc === 'SG') return !PUBLISHED.SG.includes(year);
  return false;
};

// One row per calendar day off. Multi-day holidays (e.g. Eid in Turkey or Saudi Arabia) are expanded;
// a day counts only if at least 12 hours of it are off, so half days are left out.
const list = (hd, year, cc) => {
  const en = hd.getHolidays(year, 'en').filter((d) => d.type === 'public');
  const de = hd.getHolidays(year, 'de').filter((d) => d.type === 'public');
  const deByRule = new Map(de.map((d) => [d.rule + d.date, d.name]));
  const rows = new Map();
  for (const d of en) {
    const first = Date.UTC(+d.date.slice(0, 4), +d.date.slice(5, 7) - 1, +d.date.slice(8, 10));
    const ms = d.end - d.start;
    const startHour = +d.date.slice(11, 13);
    for (let i = 0; i * 24 * HOUR < ms + startHour * HOUR; i++) {
      const dayStart = i * 24 - startHour;
      const covered = Math.min(24, ms / HOUR - dayStart) - Math.max(0, -dayStart);
      if (covered < 12) continue;
      const date = new Date(first + i * 24 * HOUR).toISOString().slice(0, 10);
      if (!date.startsWith(String(year)) || rows.has(date)) continue;
      rows.set(date, [date, d.name, deByRule.get(d.rule + d.date) || d.name, ...(isTentative(cc, year, d.rule) ? [1] : [])]);
    }
  }
  return [...rows.values()].sort((a, b) => a[0].localeCompare(b[0]));
};

const manualList = (cc, year) =>
  (MANUAL[cc][year] || []).map(([date, name, t]) => [date, name, DE_NAMES[name] || name, ...(t ? [1] : [])]);

await mkdir('data', { recursive: true });
const index = {};
for (const cc of COUNTRIES) {
  const manual = !!MANUAL[cc];
  const states = manual ? {} : new Holidays(cc).getStates(cc) || {};
  const years = {};
  for (const y of YEARS) {
    years[y] = { '': manual ? manualList(cc, y) : list(new Holidays(cc), y, cc) };
    for (const st of Object.keys(states)) years[y][st] = list(new Holidays(cc, st), y, cc);
  }
  await writeFile(`data/${cc}.json`, JSON.stringify({ country: cc, states, years }));
  index[cc] = { states: Object.keys(states).length };
  console.log(cc, Object.keys(states).length, 'states');
}
const weekends = Object.fromEntries(COUNTRIES.map((cc) => [cc, WEEKENDS[cc] || [6, 0]]));
await writeFile('data/index.json', JSON.stringify({ countries: COUNTRIES, years: YEARS, weekends, source: 'date-holidays (CC BY-SA 4.0)' }));
