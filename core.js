/* Steady: data and rules. No UI in here. */
'use strict';
const KEY = 'steady.v1';
const MEALS = ['breakfast', 'lunch', 'dinner', 'snacks'];
const MEAL_NAME = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snacks: 'Snacks' };

/* ---------- dates (all local, keyed YYYY-MM-DD) ---------- */
const pad = n => String(n).padStart(2, '0');
const keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
let _todayOverride = null;
const today = () => _todayOverride || keyOf(new Date());
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
const weekday = k => parseKey(k).getDay(); // 0 = Sunday
const dayNum = k => Math.floor(Date.UTC(...k.split('-').map((v, i) => i === 1 ? v - 1 : +v)) / 86400000);
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const fmtLong = k => parseKey(k).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
const fmtShort = k => parseKey(k).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const fmtFull = k => parseKey(k).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
const num = n => Math.round(n).toLocaleString('en-US');

/* ---------- state ---------- */
function fresh() {
  return {
    v: 1,
    startDate: today(),
    settings: { limits: [2200, 1800, 1800, 1800, 1800, 1876, 2200], mode: 'lose', startWeight: null, goalWeight: null, planned: {}, setupDone: false },
    days: {},
    walks: [],
    weights: [],
    activeWalk: null
  };
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const j = JSON.parse(raw); if (j && j.v === 1) return j; }
  } catch (e) { /* fall through */ }
  return fresh();
}
let S = load();
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ } if (typeof W !== 'undefined') W.schedule(); }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function day(k) { return S.days[k] || null; }
function ensureDay(k) {
  if (!S.days[k]) S.days[k] = { foods: { breakfast: [], lunch: [], dinner: [], snacks: [] }, skipped: false, limit: null, video: false, med: false, swapV: 0, swapM: 0 };
  return S.days[k];
}
// Past days keep the limit that applied to them, so later changes never rewrite history.
function lockPast() {
  const t = today();
  for (const k of Object.keys(S.days)) {
    const D = S.days[k];
    if (k < t && D.limit == null) D.limit = S.settings.limits[weekday(k)];
  }
}
const limitFor = k => { const D = day(k); return (D && D.limit != null && k < today()) ? D.limit : S.settings.limits[weekday(k)]; };
const foodsOf = k => { const D = day(k); return D ? MEALS.flatMap(m => D.foods[m]) : []; };
const totalOf = k => foodsOf(k).reduce((a, f) => a + f.cal, 0);
const mealTotal = (k, m) => { const D = day(k); return D ? D.foods[m].reduce((a, f) => a + f.cal, 0) : 0; };
const isPlanned = k => Object.prototype.hasOwnProperty.call(S.settings.planned, k);
const isSkipped = k => !!(day(k) && day(k).skipped);
function status(k) {
  if (isPlanned(k)) return 'planned';
  if (isSkipped(k)) return 'skipped';
  if (foodsOf(k).length) return totalOf(k) > limitFor(k) ? 'over' : 'under';  // exactly at limit counts as under
  return 'none';
}

/* ---------- foods ---------- */
function addFood(k, meal, name, cal) {
  name = (name || '').trim(); cal = Math.round(Number(cal));
  if (!name || !isFinite(cal) || cal < 0) return false;
  const D = ensureDay(k);
  D.foods[meal].push({ id: uid(), name, cal });
  D.skipped = false;
  save(); return true;
}
function removeFood(k, meal, id) { const D = day(k); if (!D) return; D.foods[meal] = D.foods[meal].filter(f => f.id !== id); save(); }
// Suggestions: foods logged before for this meal, most used first.
function suggestions(meal, q) {
  const map = new Map();
  for (const k of Object.keys(S.days)) {
    for (const f of S.days[k].foods[meal]) {
      const id = f.name.toLowerCase();
      const e = map.get(id) || { name: f.name, cal: f.cal, count: 0, last: '' };
      e.count++; if (k >= e.last) { e.last = k; e.cal = f.cal; e.name = f.name; }
      map.set(id, e);
    }
  }
  let list = [...map.values()];
  q = (q || '').trim().toLowerCase();
  if (q) list = list.filter(e => e.name.toLowerCase().includes(q));
  list.sort((a, b) => b.count - a.count || (a.last < b.last ? 1 : -1) || a.name.localeCompare(b.name));
  return list.slice(0, 8);
}

/* ---------- daily videos ---------- */
const KINDS = { video: 'motivation', med: 'meditation' };
// Each day gets one video of each kind. It is chosen the first time you look at it and then kept for that day.
// Videos you have not been shown yet come first, in list order (new uploads are added to the front of the list).
// When you have been through the whole list it starts over, so repeats are fine.
function pickVideo(k, which) { // which: 'video' | 'med'
  const list = (window.VIDEOS || {})[KINDS[which]] || [];
  if (!list.length) return null;
  S.picks = S.picks || {}; S.seen = S.seen || { video: [], med: [] };
  const pk = k + ':' + which;
  let v = S.picks[pk] && list.find(x => x.id === S.picks[pk]);
  if (!v) {
    let seen = S.seen[which] = S.seen[which] || [];
    let pool = list.filter(x => !seen.includes(x.id));
    if (!pool.length) { seen = S.seen[which] = []; pool = list.slice(); }
    v = pool[0]; seen.push(v.id); S.picks[pk] = v.id;
    const cut = addDays(today(), -30);
    for (const key of Object.keys(S.picks)) if (key.slice(0, 10) < cut) delete S.picks[key];
    save();
  }
  return v;
}

/* ---------- walks ---------- */
const walksOn = k => S.walks.filter(w => w.date === k);
const milesOn = k => walksOn(k).reduce((a, w) => a + w.miles, 0);
function addWalk(date, miles, seconds, manual) {
  S.walks.push({ id: uid(), date, miles: Math.round(miles * 100) / 100, seconds: Math.round(seconds), manual: !!manual });
  S.walks.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  save();
}
function walkStreak() {
  let k = today(), n = 0;
  if (!walksOn(k).length) k = addDays(k, -1);
  while (walksOn(k).length) { n++; k = addDays(k, -1); }
  return n;
}
const fmtDur = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return h ? `${h}:${pad(m)}:${pad(x)}` : `${m}:${pad(x)}`; };
const fmtDurWords = s => { const m = Math.round(s / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} m` : `${m} m`; };
const fmtPace = (seconds, miles) => { if (miles < 0.05) return '--'; const p = seconds / miles; return `${Math.floor(p / 60)}'${pad(Math.round(p % 60) % 60)}"`; };

/* ---------- checklist + streak ---------- */
function checklist(k) {
  const planned = isPlanned(k), skipped = isSkipped(k);
  const cal = foodsOf(k).length > 0 || skipped || planned;
  const D = day(k) || {};
  return {
    video: { na: planned, done: !planned && !!D.video },
    med: { na: planned, done: !planned && !!D.med },
    walk: { na: planned, done: !planned && walksOn(k).length > 0 },
    cal: { na: false, done: cal }
  };
}
// done = all four checked; hold = planned day off (keeps streak, adds nothing); fail = resets; open = today still in progress
function dayResult(k) {
  if (isPlanned(k)) return 'hold';
  if (isSkipped(k)) return 'fail';
  const c = checklist(k);
  if (c.video.done && c.med.done && c.walk.done && c.cal.done) return 'done';
  return k >= today() ? 'open' : 'fail';
}
function streak() {
  let n = 0, k = today();
  for (let i = 0; i < 4000 && k >= S.startDate; i++) {
    const r = dayResult(k);
    if (r === 'done') n++;
    else if (r === 'fail') break;
    k = addDays(k, -1);
  }
  return n;
}

/* ---------- weight ---------- */
function weightsSorted() { return [...S.weights].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)); }
function logWeight(date, lb) {
  lb = Number(lb); if (!isFinite(lb) || lb <= 0) return false;
  const ex = S.weights.find(w => w.date === date);
  if (ex) ex.lb = Math.round(lb * 10) / 10; else S.weights.push({ id: uid(), date, lb: Math.round(lb * 10) / 10 });
  save(); return true;
}

/* ---------- backup ---------- */
const exportJSON = () => JSON.stringify(S, null, 1);
function importJSON(text) {
  const j = JSON.parse(text);
  if (!j || j.v !== 1 || !j.settings || !j.days) throw new Error('That does not look like a Steady backup.');
  S = j; save();
}

lockPast(); save();
