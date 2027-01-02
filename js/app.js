// Long-weekend planner UI. Shared by /holidays/ (English) and /brueckentage/ (German).
// Settings live only in the page address, so nothing is stored on the visitor's device.
import { plan, toICS, fromISO } from './planner.js';
import { STRINGS } from './i18n.js';

const DATA = '/holidays/data/';
const lang = document.documentElement.lang === 'de' ? 'de' : 'en';
const T = STRINGS[lang];
const PAGES = { en: '/holidays/', de: '/brueckentage/' };
const $ = (id) => document.getElementById(id);
const cache = new Map();

const regionNames = new Intl.DisplayNames([lang], { type: 'region' });
const fmt = new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const fmtDay = (iso) => fmt.format(new Date(fromISO(iso)));

// ---------- State from the address ----------
const params = new URLSearchParams(location.search);
const index = await fetchJSON(DATA + 'index.json').catch(() => null);
if (!index) {
  $('status').textContent = T.loadError;
  throw new Error('index.json missing');
}

// Best guess of where the visitor is: time zone first (it follows the device's location),
// then the browser language's region, then Germany.
const TIME_ZONES = {
  DE: ['Europe/Berlin', 'Europe/Busingen'],
  AT: ['Europe/Vienna'],
  CH: ['Europe/Zurich'],
  GB: ['Europe/London', 'Europe/Belfast'],
};
const guessCountry = () => {
  let tz = '';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    /* very old browser: fall through */
  }
  for (const [cc, zones] of Object.entries(TIME_ZONES)) if (zones.includes(tz) && index.countries.includes(cc)) return cc;
  if (/^(America\/(New_York|Detroit|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Juneau|Boise|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+|Menominee|Sitka|Nome|Adak|Metlakatla|Yakutat)|Pacific\/Honolulu)$/.test(tz) && index.countries.includes('US')) return 'US';
  if (lang === 'de') return 'DE';
  const region = (navigator.language || '').split('-')[1]?.toUpperCase();
  return tz === '' && index.countries.includes(region) ? region : 'DE';
};
const now = new Date();
const defaultYear = now.getMonth() >= 9 ? now.getFullYear() + 1 : now.getFullYear();

const state = {
  c: index.countries.includes(params.get('c')) ? params.get('c') : guessCountry(),
  s: params.get('s') || '',
  y: index.years.includes(+params.get('y')) ? +params.get('y') : index.years.includes(defaultYear) ? defaultYear : index.years.at(-1),
  d: clampBudget(params.get('d') ?? 30),
  w: null,
  x: new Set((params.get('x') || '').split(',').filter(isISO)),
  a: (params.get('a') || '')
    .split(',')
    .map((p) => p.split('~'))
    .filter(([d]) => isISO(d))
    .map(([d, n]) => ({ date: d, name: (n || '').slice(0, 40) })),
};

const countryWeekend = (cc) => [...(index.weekends?.[cc] || [6, 0])];
state.w = /^[0-6]{0,7}$/.test(params.get('w') || '') && params.get('w') !== null ? [...new Set(params.get('w').split('').map(Number))] : countryWeekend(state.c);
const guessed = guessCountry();

function isISO(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s || '');
}
function clampBudget(v) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(60, Math.max(0, n)) : 30;
}
async function fetchJSON(url) {
  if (cache.has(url)) return cache.get(url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(url);
  const json = await res.json();
  cache.set(url, json);
  return json;
}

function query() {
  const p = new URLSearchParams();
  p.set('c', state.c);
  if (state.s) p.set('s', state.s);
  p.set('y', state.y);
  p.set('d', state.d);
  const w = [...state.w].sort().join('');
  if (w !== countryWeekend(state.c).sort().join('')) p.set('w', w);
  if (state.x.size) p.set('x', [...state.x].sort().join(','));
  if (state.a.length) p.set('a', state.a.map((h) => (h.name ? `${h.date}~${h.name}` : h.date)).join(','));
  return p.toString();
}
// The address stays clean (just /holidays/) until the visitor changes a setting.
// From then on it holds every setting, so a shared link opens the exact same plan.
let customised = [...params.keys()].length > 0;
function syncAddress() {
  const q = customised ? `?${query()}` : '';
  history.replaceState(null, '', `${location.pathname}${q}`);
  for (const [l, path] of Object.entries(PAGES)) {
    const link = document.querySelector(`[data-lang-link="${l}"]`);
    if (link) link.href = `${path}${q}`;
  }
}

// ---------- Small DOM helpers (text is always set with textContent) ----------
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (v !== false && v !== null && v !== undefined) node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c) node.append(c);
  return node;
}

// ---------- Static labels ----------
function fillLabels() {
  document.querySelectorAll('[data-t]').forEach((n) => {
    const v = T[n.dataset.t];
    if (typeof v === 'string') n.textContent = v;
  });
  $('budget-error').textContent = '';
}

// ---------- Controls ----------
async function renderControls() {
  const country = $('country');
  country.replaceChildren(
    ...index.countries
      .map((c) => ({ c, name: regionNames.of(c) }))
      .sort((a, b) => (b.c === guessed) - (a.c === guessed) || a.name.localeCompare(b.name, lang))
      .map(({ c, name }) => el('option', { value: c, text: name, selected: c === state.c }))
  );
  const year = $('year');
  year.replaceChildren(...index.years.map((y) => el('option', { value: y, text: y, selected: y === state.y })));
  $('budget').value = state.d;

  const data = await fetchJSON(`${DATA}${state.c}.json`);
  const states = Object.entries(data.states).sort((a, b) => a[1].localeCompare(b[1], lang));
  if (state.s && !data.states[state.s]) state.s = '';
  if (!state.s && state.c === 'DE' && !params.get('s')) state.s = 'BE';
  const stateSel = $('state');
  stateSel.replaceChildren(
    el('option', { value: '', text: T.nationwide, selected: !state.s }),
    ...states.map(([code, name]) => el('option', { value: code, text: name, selected: code === state.s }))
  );
  stateSel.disabled = states.length === 0;

  const wk = $('weekend');
  const order = [1, 2, 3, 4, 5, 6, 0];
  wk.replaceChildren(
    ...order.map((d) =>
      el('button', {
        type: 'button',
        class: 'chip',
        'data-day': d,
        'aria-pressed': String(state.w.includes(d)),
        text: T.weekdaysShort[d],
        onclick: () => {
          customised = true;
          state.w = state.w.includes(d) ? state.w.filter((x) => x !== d) : [...state.w, d];
          update();
        },
      })
    )
  );
}

// ---------- Results ----------
function syncWeekendChips() {
  document.querySelectorAll('#weekend .chip').forEach((chip) => chip.setAttribute('aria-pressed', String(state.w.includes(+chip.dataset.day))));
}

async function update() {
  syncAddress();
  syncWeekendChips();
  const data = await fetchJSON(`${DATA}${state.c}.json`);
  const key = state.s && data.states[state.s] !== undefined ? state.s : '';
  const holidays = new Map();
  const tentative = new Set();
  const listThisYear = [];
  for (const y of [state.y - 1, state.y, state.y + 1]) {
    for (const [date, en, de, t] of data.years[y]?.[key] || []) {
      const name = lang === 'de' ? de : en;
      if (y === state.y) listThisYear.push({ date, name, tentative: !!t });
      if (t) tentative.add(date);
      if (!state.x.has(date)) holidays.set(date, name);
    }
  }
  for (const h of state.a) holidays.set(h.date, h.name || T.myDay);

  const r = plan({ year: state.y, holidays, weekend: state.w, budget: state.d, tentative });
  const place = key ? data.states[key] : regionNames.of(state.c);
  $('title').textContent = T.title(state.y);
  document.title = `${T.title(state.y)} · ${place} · a bit of alles`;

  renderPlan(r);
  renderDeals(r);
  renderFree(r);
  renderHolidayList(listThisYear, place);
  const notes = [T.countryNote?.[state.c], listThisYear.some((h) => h.tentative) ? T.tentativeNote : null].filter(Boolean);
  $('country-note').hidden = notes.length === 0;
  $('country-note').replaceChildren(...notes.map((n) => el('p', { text: n })));
  $('status').textContent = '';
}

function renderPlan(r) {
  const count = r.deals.filter((d) => d.inPlan).length;
  $('plan-text').innerHTML = T.plan(r.used, r.budget, r.daysOff) + (count ? ` · ${T.recommendedCount(count)}` : '');
  $('plan-left').textContent = T.planLeft(r.budget - r.used);
  const inPlan = r.deals.filter((d) => d.inPlan);
  const btn = $('calendar-all');
  btn.hidden = inPlan.length === 0;
  btn.onclick = () => download(inPlan);
}

function strip(days) {
  return el(
    'div',
    { class: 'strip', role: 'img', 'aria-label': days.map((d) => `${fmtDay(d.iso)}: ${T.legend[d.kind]}${d.holiday ? ' (' + d.holiday + (d.tentative ? ', ' + T.tentative : '') + ')' : ''}`).join(', ') },
    days.map((d) => el('span', { class: `day ${d.kind}${d.tentative ? ' tentative' : ''}`, title: d.holiday ? d.holiday + (d.tentative ? ` (${T.tentative})` : '') : T.legend[d.kind] }, el('small', { text: T.weekdaysShort[d.wd] }), el('b', { text: String(+d.iso.slice(8)) })))
  );
}

function renderDeals(r) {
  const list = $('deals');
  if (!r.deals.length) {
    list.replaceChildren(el('p', { class: 'empty', text: T.noDeals }));
    return;
  }
  list.replaceChildren(
    ...r.deals.map((d) => {
      const first = d.leaveDays[0];
      const last = d.leaveDays.at(-1);
      return el(
        'article',
        { class: `deal${d.inPlan ? ' in-plan' : ''}` },
        el(
          'div',
          { class: 'deal-head' },
          el('div', {}, el('h3', { text: d.names.join(' & ') }), el('p', { class: 'range', text: `${fmtDay(d.from)} – ${fmtDay(d.to)}` })),
          el('span', { class: 'badge', text: T.deal(d.leave, d.total) })
        ),
        el('p', { class: 'take', text: `${T.takeOff}: ${first === last ? fmtDay(first) : fmtDay(first) + ' – ' + fmtDay(last)}` }),
        strip(d.days),
        d.alt ? el('p', { class: 'alt', text: T.alt(fmtDay(d.alt.from), fmtDay(d.alt.to)) }) : null,
        d.tentative ? el('p', { class: 'tentative-note', text: T.tentativeDeal }) : null,
        el('div', { class: 'deal-foot' }, d.inPlan ? el('span', { class: 'tag', text: '★ ' + T.inPlan }) : el('span'), el('button', { type: 'button', class: 'link', text: T.calendarOne, onclick: () => download([d], 'one') }))
      );
    })
  );
}

function renderFree(r) {
  $('free-section').hidden = r.free.length === 0;
  $('free').replaceChildren(...r.free.map((f) => el('li', {}, el('b', { text: `${fmtDay(f.from)} – ${fmtDay(f.to)}` }), el('span', { text: ` · ${f.names.join(' & ')}` }))));
}

function renderHolidayList(list, place) {
  $('holidays-title').textContent = T.holidaysTitle(state.y, place);
  const items = list.map(({ date, name, tentative }) => {
    const id = `h-${date}`;
    return el(
      'li',
      {},
      el('input', {
        type: 'checkbox',
        id,
        checked: !state.x.has(date),
        onchange: (e) => {
          customised = true;
          e.target.checked ? state.x.delete(date) : state.x.add(date);
          update();
        },
      }),
      el('label', { for: id }, el('span', { class: 'date', text: fmtDay(date) }), el('span', {}, name, tentative ? el('span', { class: 'tag-tentative', text: T.tentative }) : null))
    );
  });
  const mine = state.a
    .filter((h) => h.date.startsWith(String(state.y)))
    .map((h) =>
      el(
        'li',
        { class: 'mine' },
        el('span', { class: 'date', text: fmtDay(h.date) }),
        el('span', { text: h.name || T.myDay }),
        el('button', {
          type: 'button',
          class: 'link',
          text: T.remove,
          'aria-label': `${T.remove}: ${fmtDay(h.date)}`,
          onclick: () => {
            customised = true;
            state.a = state.a.filter((x) => x !== h);
            update();
          },
        })
      )
    );
  $('holiday-list').replaceChildren(...items, ...mine);
  const dateInput = $('add-date');
  dateInput.min = `${state.y}-01-01`;
  dateInput.max = `${state.y}-12-31`;
}

// Anonymous usage counts (Umami). Only the country, year and which button was used; never the
// page address, the leave budget or the names of self-added days off.
function track(name, data) {
  try {
    if (window.umami) window.umami.track(name, data);
  } catch {
    /* statistics blocked or not loaded: ignore */
  }
}

function download(breaks, scope = 'all') {
  track('Planner: calendar download', { scope, country: state.c, year: state.y });
  const ics = toICS(breaks, { title: T.icsTitle, leaveWord: T.icsLeave });
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  const a = el('a', { href: url, download: lang === 'de' ? `brueckentage-${state.y}.ics` : `long-weekends-${state.y}.ics` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------- Events ----------
$('country').addEventListener('change', async (e) => {
  customised = true;
  state.c = e.target.value;
  track('Planner: country', { country: state.c });
  state.s = '';
  state.w = countryWeekend(state.c);
  state.x.clear();
  await renderControls();
  update();
});
$('state').addEventListener('change', (e) => {
  customised = true;
  state.s = e.target.value;
  state.x.clear();
  update();
});
$('year').addEventListener('change', (e) => {
  customised = true;
  state.y = +e.target.value;
  track('Planner: year', { year: state.y });
  state.x.clear();
  update();
});
$('budget').addEventListener('input', (e) => {
  const raw = e.target.value;
  const ok = raw !== '' && Number(raw) >= 0 && Number(raw) <= 60;
  $('budget-error').textContent = ok ? '' : T.errBudget;
  if (!ok) return;
  customised = true;
  state.d = clampBudget(raw);
  update();
});
$('add-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const date = $('add-date').value;
  if (!isISO(date)) {
    $('add-error').textContent = T.errDate;
    return;
  }
  customised = true;
  state.a = [...state.a.filter((h) => h.date !== date), { date, name: $('add-name').value.trim().slice(0, 40).replace(/[,~]/g, ' ') }];
  $('add-date').value = '';
  $('add-name').value = '';
  update();
});
$('add-date').addEventListener('input', () => ($('add-error').textContent = ''));
$('share').addEventListener('click', async () => {
  const url = `${location.origin}${location.pathname}?${query()}`;
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, url });
      track('Planner: share', { method: 'share sheet' });
      return;
    } catch {
      /* cancelled: fall back to copying */
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    track('Planner: share', { method: 'copy link' });
    $('share-status').textContent = T.copied;
    setTimeout(() => ($('share-status').textContent = ''), 2500);
  } catch {
    prompt(T.share, url);
  }
});

fillLabels();
$('status').textContent = T.loading;
await renderControls();
await update();
