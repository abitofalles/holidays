// Checks the planner against hand-verified Berlin 2027 results. Run: npm test
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { plan } from '../js/planner.js';

const data = JSON.parse(await readFile(new URL('../data/DE.json', import.meta.url)));
const holidays = new Map();
for (const y of [2026, 2027, 2028]) for (const [d, , de] of data.years[y].BE) holidays.set(d, de);

const r = plan({ year: 2027, holidays, weekend: [0, 6], budget: 30 });
for (const d of r.deals) console.log(d.inPlan ? '*' : ' ', d.from, '→', d.to, `${d.leave} → ${d.total}`, d.names.join(', '), d.alt ? `(or ${d.alt.from} → ${d.alt.to})` : '');
console.log('free:', r.free.map((f) => `${f.from}→${f.to} ${f.names}`).join(' | '));
console.log(`plan: ${r.used}/${r.budget} leave days → ${r.daysOff} days off`);

const find = (from, to) => r.deals.find((d) => d.from === from && d.to === to);
assert.ok(find('2027-05-06', '2027-05-09'), 'Ascension: take Fri 7 May, 4 days off');
const easter = r.deals.find((d) => d.names.includes('Karfreitag'));
assert.equal(easter.leave, 4);
assert.equal(easter.total, 10);
assert.ok(r.free.some((f) => f.from === '2027-03-06' && f.to === '2027-03-08'), 'Frauentag long weekend is free');
assert.ok(r.used <= 30);
for (const d of r.deals) for (const x of d.leaveDays) assert.ok(!holidays.has(x) && ![0, 6].includes(new Date(x).getUTCDay()), 'leave only on workdays');
console.log('All checks passed.');
