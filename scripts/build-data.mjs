// Builds data/<COUNTRY>.json from the open date-holidays dataset (ISC + CC BY-SA 4.0).
// Only "public" holidays (days off by law) are kept. Run: npm run data
import Holidays from 'date-holidays';
import { writeFile, mkdir } from 'node:fs/promises';

const COUNTRIES = ['DE', 'AT', 'CH', 'GB', 'US', 'NL', 'BE', 'FR', 'ES', 'IT', 'PL', 'IE', 'PT', 'DK', 'SE', 'NO', 'LU', 'CA', 'AU', 'NZ'];
// Usual weekend per country (0 = Sunday … 6 = Saturday). Everyone not listed: Saturday + Sunday.
const WEEKENDS = {};
const YEARS = [2026, 2027, 2028];

const list = (hd, year) => {
  const en = hd.getHolidays(year, 'en').filter((d) => d.type === 'public');
  const de = hd.getHolidays(year, 'de').filter((d) => d.type === 'public');
  const deByDate = new Map(de.map((d) => [d.date.slice(0, 10), d.name]));
  const seen = new Set();
  const out = [];
  for (const d of en) {
    const date = d.date.slice(0, 10);
    if (seen.has(date)) continue;
    seen.add(date);
    out.push([date, d.name, deByDate.get(date) || d.name]);
  }
  return out;
};

await mkdir('data', { recursive: true });
const index = {};
for (const cc of COUNTRIES) {
  const base = new Holidays(cc);
  const states = base.getStates(cc) || {};
  const years = {};
  for (const y of YEARS) {
    years[y] = { '': list(new Holidays(cc), y) };
    for (const st of Object.keys(states)) years[y][st] = list(new Holidays(cc, st), y);
  }
  await writeFile(`data/${cc}.json`, JSON.stringify({ country: cc, states, years }));
  index[cc] = { states: Object.keys(states).length };
  console.log(cc, Object.keys(states).length, 'states');
}
const weekends = Object.fromEntries(COUNTRIES.map((cc) => [cc, WEEKENDS[cc] || [6, 0]]));
await writeFile('data/index.json', JSON.stringify({ countries: COUNTRIES, years: YEARS, weekends, source: 'date-holidays (CC BY-SA 4.0)' }));
