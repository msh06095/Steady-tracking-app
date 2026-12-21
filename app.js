/* Steady: screens and interaction. Rules live in core.js. */
'use strict';

/* ---------- small helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const svg = (d, size = 22, sw = 1.8, fill = 'none') => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const P = {
  check: 'M5 12.5l4.5 4.5L19 7.5', chev: 'M9 5l7 7-7 7', back: 'M15 5l-7 7 7 7', close: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14',
  gear: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M6 15v4', cal: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4',
  note: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', dash: 'M6 12h12', bolt: 'M13 3L5 13h6l-1 8 8-10h-6z',
  today: 'M9 11l3 3 8-8M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h11',
  food: 'M4 11h16a8 8 0 0 1-16 0zM8 7c0-1.5 1-1.5 1-3M12 7c0-1.5 1-1.5 1-3',
  walk: 'M12 4.5a2.25 2.25 0 1 0 4.5 0a2.25 2.25 0 1 0-4.5 0M12.15 9.3L6.75 21.66M10.5 13.86l3.84 2.58v5.22M4.5 12C6.6 9.9 9 8.55 10.8 8.64C12.3 8.7 12.9 9.6 14.1 10.95C15.6 12.6 17.4 13.5 19.5 13.5',
  prog: 'M5 20V11M12 20V4M19 20v-6M3 20h18',
  video: 'M4 6h12a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM17 10l4-2v8l-4-2',
  med: 'M12 20c-4 0-7-3-7-7 4 0 7 3 7 7zM12 20c4 0 7-3 7-7-4 0-7 3-7 7zM12 4c2 2 2.5 5 0 8-2.5-3-2-6 0-8',
  pin: 'M12 21s-6-5.5-6-10a6 6 0 1 1 12 0c0 4.5-6 10-6 10zM12 8.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5',
  breakfast: 'M12 16a4 4 0 1 0 0-8a4 4 0 0 0 0 8M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4',
  lunch: 'M4 11h16a8 8 0 0 1-16 0zM8 7c0-1.5 1-1.5 1-3M12 7c0-1.5 1-1.5 1-3',
  dinner: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  snacks: 'M12 8c-3-2-7 0-6 5s4 8 6 7c2 1 5-2 6-7s-3-7-6-5zM12 8c0-2 1-3 3-3'
};
const ui = { tab: 'today', date: today(), pseg: 'cal', month: today().slice(0, 7), screen: null, watch: null, sheet: null, allWalks: false, loaded: today() };
if (!S.settings.setupDone) ui.screen = 'settings';

let toastT = null;
function toast(msg) {
  let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.remove('hide'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hide'), 2200);
}

/* ---------- shared pieces ---------- */
function ring(pct, over, center, label) {
  const C = 2 * Math.PI * 70;
  const col = over ? 'var(--rust)' : 'var(--mid)';
  return `<div class="ringwrap"><svg width="168" height="168" viewBox="0 0 168 168" aria-hidden="true"><circle cx="84" cy="84" r="70" fill="none" stroke="var(--tint)" stroke-width="14"/><circle cx="84" cy="84" r="70" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(C * Math.min(1, Math.max(0, pct))).toFixed(1)} ${C.toFixed(1)}"/></svg><div class="ctr"><div class="ringnum" style="color:${over ? 'var(--rust)' : 'var(--ink)'}">${center}</div><div class="ringlab">${label}</div></div></div>`;
}
function navBar() {
  const tabs = [['today', 'Today', P.today], ['food', 'Food Log', P.food], ['walk', 'Walk', P.walk], ['prog', 'Progress', P.prog]];
  return `<nav class="nav" aria-label="Main">${tabs.map(([id, l, d]) => `<button class="${ui.tab === id ? 'on' : ''}" data-a="tab" data-t="${id}" ${ui.tab === id ? 'aria-current="page"' : ''}>${svg(d, 24)}${l}</button>`).join('')}</nav>`;
}
const tick = done => `<span class="tick ${done ? 'done' : ''}">${svg(done ? P.check : P.chev, 18, 2.4)}</span>`;

/* ---------- TODAY ---------- */
function weekStrip() {
  const t = today(), wd = (weekday(t) + 6) % 7, mon = addDays(t, -wd), L = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  return L.map((l, i) => {
    const k = addDays(mon, i); let cls, txt = parseKey(k).getDate();
    if (k === t) { const r = dayResult(k); cls = r === 'done' ? 'done' : r === 'hold' ? 'plan' : 'today'; }
    else if (k > t) cls = isPlanned(k) ? 'plan' : 'fut';
    else if (k < S.startDate) cls = 'fut';
    else { const r = dayResult(k); cls = r === 'done' ? 'done' : r === 'hold' ? 'plan' : 'miss'; }
    if (cls === 'done') txt = svg(P.check, 16, 3);
    return `<div class="d"><div class="l">${l}</div><div class="dot ${cls}">${txt}</div></div>`;
  }).join('');
}
function todayView() {
  const k = today(), c = checklist(k), planned = isPlanned(k), skipped = isSkipped(k), n = streak();
  const v = planned ? null : pickVideo(k, 'video'), m = planned ? null : pickVideo(k, 'med');
  const doneN = [c.video, c.med, c.walk, c.cal].filter(x => x.done).length;
  const L = limitFor(k), rem = L - totalOf(k), has = foodsOf(k).length > 0;
  const rows = [
    { id: 'video', ic: P.video, t: 'Daily video', s: c.video.na ? 'Not needed today' : v ? `${v.t} · ${v.c}` : 'No videos available', st: c.video, a: 'openWatch', arg: 'video' },
    { id: 'med', ic: P.med, t: 'Daily meditation', s: c.med.na ? 'Not needed today' : m ? `${m.t} · ${m.c}` : 'No videos available', st: c.med, a: 'openWatch', arg: 'med' },
    { id: 'walk', ic: P.walk, t: 'Daily walk', s: c.walk.na ? 'Not needed today' : c.walk.done ? `${milesOn(k).toFixed(2)} mi · saved today` : 'Tap to start a walk', st: c.walk, a: 'tab', arg: 'walk' },
    { id: 'cal', ic: P.food, t: 'Track calories', s: planned ? 'Day off · no target' : skipped ? 'Skipped today' : has ? `${num(Math.abs(rem))} ${rem >= 0 ? 'remaining' : 'over'} · ${WEEKDAYS[weekday(k)]} limit ${num(L)}` : 'Nothing logged yet', st: c.cal, a: 'goFoodToday' }
  ];
  const head = planned ? 'Day off: nothing needed' : skipped ? 'Skipped today: streak resets' : `of 4 done today`;
  const foot = planned ? 'A planned day off holds your streak. It does not add a day, and it does not reset it.' : 'Planned days off keep your streak safe. A missed task or an unplanned skip resets it.';
  return `<div class="screen">
  <div class="hdr left"><div class="mid"><div class="eyebrow">Today</div><div class="big">${fmtLong(k)}</div></div><div class="chip" aria-label="Streak ${n} days"><span style="color:var(--rust)">${svg(P.bolt, 15, 1.5, 'currentColor')}</span>${n}</div></div>
  <div class="card streakcard">
    <div class="bigstreak"><span style="color:var(--rust);width:28px;display:flex;justify-content:center">${svg(P.bolt, 28, 1.5, 'currentColor')}</span><div><div class="n">${n}</div><div class="small muted" style="font-weight:600">day streak${planned ? ' · safe today' : ''}</div></div></div>
    <div class="week">${weekStrip()}</div>
    <div class="small muted">${foot}</div>
  </div>
  <div class="card checklist">
    <div class="top"><div class="count">${planned ? svg(P.check, 18, 2.6) : skipped ? svg(P.dash, 18, 2.6) : doneN}</div><div class="h2">${head}</div></div>
    ${rows.map(r => `<button class="crow ${r.st.na ? 'na' : ''}" data-a="${r.a}" data-arg="${r.arg || ''}">
      <span class="ico ${r.st.done ? 'done' : ''}" style="${r.st.na ? 'color:var(--mid)' : ''}">${svg(r.ic, 20)}</span>
      <span class="grow" style="display:flex;flex-direction:column;gap:1px"><span class="t">${r.t}</span><span class="s">${esc(r.s)}</span></span>
      ${r.st.na ? `<span class="tick">${svg(P.dash, 18, 2.4)}</span>` : tick(r.st.done)}
    </button>`).join('')}
  </div>
  ${planned ? '' : `<div class="small muted" style="padding:0 6px">Video and meditation open in YouTube, then you check them off here. Walk checks off when you save a walk.</div>`}
  </div>${navBar()}`;
}

/* ---------- FOOD LOG ---------- */
function foodView() {
  const k = ui.date, t = today(), st = status(k), L = limitFor(k), T = totalOf(k), rem = L - T;
  const eyebrow = k === t ? 'Today' : k < t ? 'Past day' : 'Upcoming';
  const dim = st === 'planned' || st === 'skipped';
  const over = st === 'over';
  const centerNum = st === 'planned' ? '&mdash;' : num(Math.abs(rem));
  const centerLab = st === 'planned' ? 'no target' : over ? 'calories over' : 'calories remaining';
  const budget = st === 'planned' ? 'Day off · no target' : `${WEEKDAYS[weekday(k)]}'s budget · ${num(L)} cal`;
  const D = day(k);
  const meals = MEALS.map(m => {
    const items = D ? D.foods[m] : [];
    return `<div class="card meal">
      <div class="head"><div class="ico">${svg(P[m], 20)}</div><div class="grow"><div style="font-size:15px;font-weight:700">${MEAL_NAME[m]}</div><div class="tiny muted" style="font-weight:600">${num(mealTotal(k, m))} cal</div></div>
      <button class="addbtn" aria-label="Add ${MEAL_NAME[m]}" data-a="addSheet" data-m="${m}"><span>${svg(P.plus, 18, 2.4)}</span></button></div>
      ${items.map(f => `<div class="item"><span class="nm">${esc(f.name)}</span><span class="ca">${num(f.cal)}</span><button aria-label="Remove ${esc(f.name)}" data-a="delFood" data-m="${m}" data-id="${f.id}">${svg(P.close, 16, 2)}</button></div>`).join('')}
    </div>`;
  }).join('');
  let floater = '';
  if (st === 'skipped') floater = `<div class="scrim"></div><div class="floater"><div class="big">Skipped</div><div class="small muted">You skipped logging this day. It shows grey on your calendar and ends your daily streak.</div><button class="btn out" data-a="unskip">Undo skip and log this day</button></div>`;
  if (st === 'planned') { const note = S.settings.planned[k]; floater = `<div class="scrim"></div><div class="floater"><div class="big">Day off</div>${note ? `<div class="notebox"><div class="tiny muted" style="font-weight:700">Note to self</div><div style="font-size:16px;font-weight:600;font-style:italic;margin-top:2px">${esc(note)}</div></div>` : ''}<div class="row small" style="font-weight:600;gap:8px"><span style="color:var(--rust)">${svg(P.bolt, 16, 1.5, 'currentColor')}</span>Streak safe: planned days off don't reset it.</div><div class="row" style="width:100%;gap:10px"><button class="btn out sm" style="flex:1" data-a="planSheet" data-k="${k}">Edit note</button><button class="btn ghost sm" style="flex:1" data-a="unplan" data-k="${k}">Remove day off</button></div></div>`; }
  return `<div class="screen">
  <div class="hdr"><button class="iconbtn" aria-label="Settings" data-a="settings">${svg(P.gear)}</button>
    <div class="mid"><div class="eyebrow">${eyebrow}</div><div class="row" style="justify-content:center;gap:0"><button class="plainbtn" style="width:30px" aria-label="Previous day" data-a="shiftDate" data-n="-1">${svg(P.back, 18, 2)}</button><div class="title">${fmtLong(k)}</div><button class="plainbtn" style="width:30px" aria-label="Next day" data-a="shiftDate" data-n="1">${svg(P.chev, 18, 2)}</button></div></div>
    <label class="iconbtn" aria-label="Pick a date">${svg(P.cal)}<input type="date" value="${k}" data-change="pickDate"></label></div>
  <div class="card pad" style="display:flex;flex-direction:column;align-items:center;gap:8px;padding-bottom:8px">
    <div class="small muted" style="font-weight:700">${budget}</div>
    ${ring(st === 'planned' ? 0 : L ? T / L : 0, over, centerNum, centerLab)}
    ${st === 'planned' ? '' : `<div class="stat2"><div><div class="l">Budget</div><div class="v">${num(L)}</div></div><div><div class="l">Eaten</div><div class="v">${num(T)}</div></div></div>`}
    ${st === 'none' ? `<button class="linkbtn" data-a="skipDay">Skip logging this day</button>` : '<div style="height:8px"></div>'}
  </div>
  <div class="h2" style="padding:2px 4px 0">Meals</div>
  ${meals}
  </div>${floater}${navBar()}`;
}

/* ---------- add food sheet ---------- */
function sugHTML(meal, q) {
  const list = suggestions(meal, q);
  if (!list.length) return `<div class="small muted">${q ? 'No matches. Add it with the button above.' : 'Foods you log will show up here for next time.'}</div>`;
  return list.map((s, i) => `<button class="fav" data-a="useSug" data-m="${meal}" data-i="${i}"><span class="grow" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(s.name)}</span><span class="c">${num(s.cal)} cal</span><span class="p">${svg(P.plus, 16, 2.4)}</span></button>`).join('');
}
function foodSheet() {
  const { meal } = ui.sheet, k = ui.date, items = day(k) ? day(k).foods[meal] : [];
  return `<div class="sheetwrap"><div class="bk" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-label="Add food">
    <div class="grab"></div>
    <div class="row sp"><div style="font-size:22px;font-weight:700">${MEAL_NAME[meal]}</div><button class="plainbtn" aria-label="Close" data-a="closeSheet">${svg(P.close, 20, 2)}</button></div>
    <div class="gap8">
      <input class="field" id="f-name" placeholder="Food name" autocomplete="off" autocapitalize="sentences" aria-label="Food name" data-input="sugFilter">
      <div class="row" style="gap:10px"><input class="field" id="f-cal" placeholder="Calories" inputmode="numeric" pattern="[0-9]*" aria-label="Calories"><button class="btn" style="width:auto;flex:none;height:52px;border-radius:14px;padding:0 22px" data-a="addFood">+ Add</button></div>
    </div>
    ${items.length ? `<div class="card pad gap8"><div class="row sp"><div class="h2">Logged</div><div class="small muted" style="font-weight:700">${num(mealTotal(k, meal))} cal</div></div>${items.map(f => `<div class="logrow"><span class="grow">${esc(f.name)}</span><span class="c">${num(f.cal)}</span><button class="plainbtn" style="width:40px;height:40px;color:var(--mid)" aria-label="Remove ${esc(f.name)}" data-a="delFood" data-m="${meal}" data-id="${f.id}" data-sheet="1">${svg(P.close, 16, 2)}</button></div>`).join('')}</div>` : ''}
    <div class="card pad gap8"><div class="h2">Your ${MEAL_NAME[meal].toLowerCase()} favorites</div><div class="gap8" id="sug">${sugHTML(meal, '')}</div></div>
  </div></div>`;
}

/* ---------- plan a day off sheet ---------- */
function planSheet() {
  const k = ui.sheet.k, existing = isPlanned(k);
  return `<div class="sheetwrap"><div class="bk" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-label="Plan a day off">
    <div class="grab"></div>
    <div class="row sp"><div style="font-size:22px;font-weight:700">${existing ? 'Edit day off' : 'Plan a day off'}</div><button class="plainbtn" aria-label="Close" data-a="closeSheet">${svg(P.close, 20, 2)}</button></div>
    <label><span class="lbl">Date</span><input class="field" type="date" id="p-date" value="${k}" min="${today()}"></label>
    <label><span class="lbl">Note to self (optional)</span><input class="field" id="p-note" placeholder="Skip day today, merry Christmas" value="${esc(S.settings.planned[k] || '')}"></label>
    <div class="banner">${svg(P.cal, 18, 2)}<span class="small" style="font-weight:500">That day shows greyed out on your calendar with your note. No calorie target, and your streak stays safe.</span></div>
    <div class="row" style="gap:10px"><button class="btn" data-a="savePlan" data-orig="${existing ? k : ''}">Save</button><button class="btn out" data-a="closeSheet">Cancel</button></div>
  </div></div>`;
}

/* ---------- WALK ---------- */
const elapsedOf = w => Math.max(0, ((w.pausedAt || Date.now()) - w.startedAt - w.pausedTotal) / 1000);
function walkView() {
  const w = S.activeWalk, t = today();
  const todays = walksOn(t);
  if (!w) {
    return `<div class="screen">
    <div class="hdr left"><div class="mid"><div class="eyebrow">Walk</div><div class="big">Track a walk</div></div></div>
    <div class="card pad gap12 center" style="padding:24px 16px">
      <div class="ico" style="width:64px;height:64px;border-radius:32px;margin:0 auto">${svg(P.walk, 30)}</div>
      <div class="small muted">Distance and pace come from your phone's GPS. Keep the screen on while you walk.</div>
      <button class="btn" data-a="startWalk">Start walk</button>
      <button class="linkbtn" data-a="manualSheet">Add a walk manually</button>
    </div>
    <div class="h2" style="padding:2px 4px 0">Today</div>
    ${todays.length ? todays.map(walkRow).join('') : `<div class="card empty">No walk saved yet today.</div>`}
    </div>${navBar()}`;
  }
  const miles = w.dist / 1609.344;
  const gps = w.pausedAt ? 'Paused' : w.gps ? `GPS locked · about ${Math.round(w.acc)} m accuracy` : 'Searching for GPS…';
  return `<div class="screen">
    <div class="hdr left"><div class="mid"><div class="eyebrow">Walking</div><div class="big" id="w-gps" style="font-size:16px;font-weight:600;color:var(--mid)">${gps}</div></div></div>
    <div class="card walkstats">
      <div class="big" id="w-mi">${miles.toFixed(2)}</div><div class="u">miles</div>
      <div class="two"><div><div class="v" id="w-time">${fmtDur(elapsedOf(w))}</div><div class="l">Time</div></div><div><div class="v" id="w-pace">${fmtPace(elapsedOf(w), miles)}</div><div class="l">Pace / mi</div></div></div>
    </div>
    <div class="row" style="gap:10px"><button class="btn out" data-a="${w.pausedAt ? 'resumeWalk' : 'pauseWalk'}">${w.pausedAt ? 'Resume' : 'Pause'}</button><button class="btn" data-a="finishSheet">Finish</button></div>
    <div class="small muted center">Keep this screen open. iPhone pauses GPS when the screen locks.</div>
  </div>${navBar()}`;
}
function walkRow(w) {
  return `<div class="card walkitem"><div class="ico">${svg(w.manual ? P.note : P.pin, 18, 2)}</div><div class="grow"><div style="font-size:15px;font-weight:700">${fmtShort(w.date)}${w.manual ? '<span class="tag">Manual</span>' : ''}</div><div class="tiny muted" style="font-weight:600">${fmtDurWords(w.seconds)} · ${w.miles.toFixed(2)} mi · ${fmtPace(w.seconds, w.miles)} /mi</div></div><button class="plainbtn" style="color:var(--mid)" aria-label="Delete walk" data-a="delWalk" data-id="${w.id}">${svg(P.close, 16, 2)}</button></div>`;
}
function manualSheet() {
  return `<div class="sheetwrap"><div class="bk" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-label="Add walk manually">
    <div class="grab"></div>
    <div class="row sp"><div style="font-size:22px;font-weight:700">Add walk manually</div><button class="plainbtn" aria-label="Close" data-a="closeSheet">${svg(P.close, 20, 2)}</button></div>
    <label><span class="lbl">Date</span><input class="field" type="date" id="m-date" value="${today()}" max="${today()}"></label>
    <label><span class="lbl">Distance (miles)</span><input class="field" id="m-mi" inputmode="decimal" placeholder="2.5" data-input="manualPace"></label>
    <label><span class="lbl">Time (minutes)</span><input class="field" id="m-min" inputmode="numeric" placeholder="45" data-input="manualPace"></label>
    <div class="row sp" style="background:var(--tint);border-radius:16px;padding:12px 16px"><span class="small muted" style="font-weight:700">Average pace</span><span id="m-pace" style="font-size:18px;font-weight:700">--</span></div>
    <div class="small muted">Manual walks count toward your daily walk and show a small "Manual" tag in your history.</div>
    <div class="row" style="gap:10px"><button class="btn" data-a="saveManual">Save walk</button><button class="btn out" data-a="closeSheet">Cancel</button></div>
  </div></div>`;
}
function finishSheet() {
  const w = S.activeWalk; if (!w) return '';
  const miles = w.dist / 1609.344, secs = elapsedOf(w);
  return `<div class="sheetwrap"><div class="bk" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-label="Finish walk">
    <div class="grab"></div>
    <div style="font-size:22px;font-weight:700">Finish this walk?</div>
    <div class="card pad row sp" style="text-align:center"><div><div style="font-size:26px;font-weight:700">${miles.toFixed(2)}</div><div class="tiny muted" style="font-weight:700">miles</div></div><div><div style="font-size:26px;font-weight:700">${fmtDur(secs)}</div><div class="tiny muted" style="font-weight:700">time</div></div><div><div style="font-size:26px;font-weight:700">${fmtPace(secs, miles)}</div><div class="tiny muted" style="font-weight:700">pace</div></div></div>
    <button class="btn" data-a="saveWalk">Save walk</button>
    <button class="btn out" data-a="closeSheet">Keep walking</button>
    <button class="btn ghost" data-a="discardWalk">Discard this walk</button>
  </div></div>`;
}

/* ---------- PROGRESS ---------- */
function progView() {
  const seg = `<div class="seg" role="tablist">${[['cal', 'Calories'], ['walks', 'Walks'], ['weight', 'Weight']].map(([id, l]) => `<button role="tab" class="${ui.pseg === id ? 'on' : ''}" data-a="pseg" data-s="${id}">${l}</button>`).join('')}</div>`;
  const body = ui.pseg === 'cal' ? progCal() : ui.pseg === 'walks' ? progWalks() : progWeight();
  return `<div class="screen"><div class="hdr"><div class="mid"><div class="title" style="font-size:20px">My Progress</div></div></div>${seg}${body}</div>${navBar()}`;
}
function progCal() {
  const [y, mo] = ui.month.split('-').map(Number), first = new Date(y, mo - 1, 1, 12), dim = new Date(y, mo, 0).getDate();
  const t = today(), counts = { under: 0, over: 0, skipped: 0, planned: 0 };
  let cells = '';
  for (let i = 0; i < first.getDay(); i++) cells += '<div></div>';
  for (let d = 1; d <= dim; d++) {
    const k = `${y}-${pad(mo)}-${pad(d)}`, st = status(k);
    if (counts[st] !== undefined) counts[st]++;
    const mk = st === 'under' ? `<span class="mk" style="color:var(--ink)">▼</span>` : st === 'over' ? `<span class="mk" style="color:var(--rust)">▲</span>` : st === 'skipped' ? `<span class="mk" style="color:var(--mid)">–</span>` : st === 'planned' ? `<span class="mk" style="color:var(--ink);display:flex;align-items:center;justify-content:center">${svg(P.note, 9, 2.4)}</span>` : '';
    cells += `<button class="cell ${st} ${k === t ? 'today' : ''}" data-a="openDay" data-k="${k}" aria-label="${fmtLong(k)}, ${st === 'none' ? 'no entry' : st}">${d}${mk}</button>`;
  }
  const monthName = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const upcoming = Object.keys(S.settings.planned).filter(k => k >= t).sort();
  return `<div class="card pad">
    <div class="row sp" style="margin-bottom:6px"><button class="plainbtn" aria-label="Previous month" data-a="month" data-n="-1">${svg(P.back, 20, 2)}</button><div style="font-size:17px;font-weight:700">${monthName}</div><button class="plainbtn" aria-label="Next month" data-a="month" data-n="1">${svg(P.chev, 20, 2)}</button></div>
    <div class="cal">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(h => `<div class="hd">${h}</div>`).join('')}${cells}</div>
  </div>
  <div class="small muted center" style="padding:0 6px">Under = at or below your limit. Over = 1 calorie or more above it.</div>
  <div class="sums">${[['under', 'Under', 'var(--ink)'], ['over', 'Over', 'var(--rust)'], ['skipped', 'Skipped', 'var(--mid)'], ['planned', 'Planned', 'var(--mid)']].map(([id, l, c]) => `<div class="card"><div class="v" style="color:${c}">${counts[id]}</div><div class="l">${l}</div></div>`).join('')}</div>
  <div class="card" style="padding:8px 8px 8px 16px"><div class="row sp" style="min-height:44px"><div class="h2">Planned days off</div><button class="linkbtn" data-a="planSheet" data-k="${addDays(t, 1)}">+ Plan a day off</button></div>
  ${upcoming.length ? upcoming.map(k => `<div class="row" style="padding:0 8px 8px 0"><div style="width:36px;height:36px;border-radius:18px;border:1.5px dotted var(--mid);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex:none">${parseKey(k).getDate()}</div><button class="grow" style="border:0;background:transparent;text-align:left;padding:0" data-a="planSheet" data-k="${k}"><div style="font-size:14px;font-weight:700">${fmtLong(k)}</div><div class="small muted" style="font-style:italic">${esc(S.settings.planned[k] || 'No note')}</div></button><button class="plainbtn" style="color:var(--mid)" aria-label="Remove day off" data-a="unplan" data-k="${k}">${svg(P.close, 16, 2)}</button></div>`).join('') : `<div class="small muted" style="padding:0 8px 12px 0">Nothing planned. Add holidays or trips so they don't break your streak.</div>`}</div>`;
}
function progWalks() {
  const t = today(), wd = (weekday(t) + 6) % 7, mon = addDays(t, -wd), L = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const st = walkStreak();
  const miles = S.walks.reduce((a, w) => a + w.miles, 0), secs = S.walks.reduce((a, w) => a + w.seconds, 0);
  const list = ui.allWalks ? S.walks : S.walks.slice(0, 5);
  return `<div class="card pad">
    <div class="row" style="justify-content:center;gap:12px"><span style="color:var(--rust)">${svg(P.bolt, 34, 1.5, 'currentColor')}</span><div style="font-size:44px;font-weight:700;line-height:1">${st}</div><div style="font-size:15px;font-weight:700;line-height:1.1">day walk<br>streak</div></div>
    <div class="week" style="margin-top:14px">${L.map((l, i) => { const k = addDays(mon, i), has = walksOn(k).length > 0; return `<div class="d"><div class="l">${l}</div><div class="dot ${has ? 'done' : 'fut'}" style="width:32px;height:32px">${has ? svg(P.check, 16, 3) : ''}</div></div>`; }).join('')}</div>
    <div class="small muted center" style="margin-top:10px;font-weight:600">Walk every day to keep your streak going</div>
  </div>
  <div class="card" style="display:flex;justify-content:space-around;text-align:center;padding:14px 8px">${[[num(miles), 'Total miles'], [num(secs / 3600), 'Total hours'], [num(S.walks.length), 'Total walks']].map(([v, l]) => `<div><div style="font-size:28px;font-weight:700;line-height:1.1">${v}</div><div class="tiny muted" style="font-weight:700">${l}</div></div>`).join('')}</div>
  <div class="row sp" style="padding:0 4px"><div class="h2">Walks</div>${S.walks.length > 5 ? `<button class="btn out sm" style="height:36px;font-size:13px" data-a="allWalks">${ui.allWalks ? 'Show less' : 'View all'}</button>` : ''}</div>
  ${list.length ? list.map(walkRow).join('') : `<div class="card empty">Your walks will show up here.</div>`}`;
}
function weightChart(ws) {
  if (ws.length < 2) return `<div class="empty">Log at least two weigh-ins to see your trend.</div>`;
  const W = 330, H = 170, pl = 38, pr = 10, pt = 12, pb = 24;
  const goal = S.settings.mode === 'lose' ? S.settings.goalWeight : null;
  const vals = ws.map(w => w.lb).concat(goal ? [goal] : []);
  let lo = Math.floor(Math.min(...vals) - 1), hi = Math.ceil(Math.max(...vals) + 1);
  const t0 = dayNum(ws[0].date), t1 = dayNum(ws[ws.length - 1].date) || t0 + 1, span = Math.max(1, t1 - t0);
  const X = d => pl + (dayNum(d) - t0) / span * (W - pl - pr), Y = v => pt + (hi - v) / (hi - lo) * (H - pt - pb);
  const pts = ws.map(w => `${X(w.date).toFixed(1)},${Y(w.lb).toFixed(1)}`).join(' ');
  const ticks = [hi, (hi + lo) / 2, lo];
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Weight trend from ${ws[0].lb} to ${ws[ws.length - 1].lb} pounds">
    ${ticks.map(v => `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--tint)"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="var(--mid)" font-family="DM Sans">${Math.round(v)}</text>`).join('')}
    ${goal ? `<line x1="${pl}" x2="${W - pr}" y1="${Y(goal)}" y2="${Y(goal)}" stroke="var(--rust)" stroke-dasharray="4 4"/><text x="${W - pr}" y="${Y(goal) - 4}" text-anchor="end" font-size="11" fill="var(--rust)" font-family="DM Sans" font-weight="700">Goal ${goal}</text>` : ''}
    <polyline points="${pts}" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${ws.map(w => `<circle cx="${X(w.date).toFixed(1)}" cy="${Y(w.lb).toFixed(1)}" r="3.5" fill="var(--ink)"/>`).join('')}
    <text x="${pl}" y="${H - 6}" font-size="11" fill="var(--mid)" font-family="DM Sans">${fmtShort(ws[0].date)}</text>
    <text x="${W - pr}" y="${H - 6}" text-anchor="end" font-size="11" fill="var(--mid)" font-family="DM Sans">${fmtShort(ws[ws.length - 1].date)}</text></svg>`;
}
function progWeight() {
  const ws = weightsSorted(), cur = ws.length ? ws[ws.length - 1].lb : S.settings.startWeight;
  const start = S.settings.startWeight != null ? S.settings.startWeight : ws.length ? ws[0].lb : null;
  const lose = S.settings.mode === 'lose', goal = S.settings.goalWeight;
  const diff = (start != null && cur != null) ? start - cur : null;
  const stats = [
    [start != null ? start.toFixed(1) : '--', 'Start (lb)'],
    [cur != null ? cur.toFixed(1) : '--', 'Current (lb)'],
    lose ? [diff != null ? (diff >= 0 ? '' : '+') + Math.abs(diff).toFixed(1) : '--', diff != null && diff < 0 ? 'Gained (lb)' : 'Lost (lb)'] : [diff != null ? (diff <= 0 ? '+' : '-') + Math.abs(diff).toFixed(1) : '--', 'Change (lb)']
  ];
  const togo = lose && goal && cur != null ? Math.max(0, cur - goal) : null;
  return `<div class="card" style="display:flex;justify-content:space-around;text-align:center;padding:14px 8px">${stats.map(([v, l]) => `<div><div style="font-size:26px;font-weight:700;line-height:1.1">${v}</div><div class="tiny muted" style="font-weight:700">${l}</div></div>`).join('')}</div>
  ${togo != null ? `<div class="small muted center" style="font-weight:600">${togo > 0 ? `${togo.toFixed(1)} lb to your goal of ${goal}` : 'Goal reached'}</div>` : !lose ? '<div class="small muted center" style="font-weight:600">Maintaining your weight</div>' : ''}
  <div class="card pad">${weightChart(ws)}</div>
  <button class="btn" data-a="weightSheet">+ Log weight</button>
  <div class="h2" style="padding:2px 4px 0">Weigh-ins</div>
  ${ws.length ? [...ws].reverse().slice(0, 30).map(w => `<div class="card walkitem" style="min-height:52px"><div class="grow" style="font-size:15px;font-weight:700">${fmtFull(w.date)}</div><div style="font-size:16px;font-weight:700">${w.lb.toFixed(1)} lb</div><button class="plainbtn" style="color:var(--mid)" aria-label="Delete weigh-in" data-a="delWeight" data-id="${w.id}">${svg(P.close, 16, 2)}</button></div>`).join('') : `<div class="card empty">No weigh-ins yet.</div>`}`;
}
function weightSheet() {
  const ws = weightsSorted(), last = ws.length ? ws[ws.length - 1].lb : (S.settings.startWeight || '');
  return `<div class="sheetwrap"><div class="bk" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-label="Log weight">
    <div class="grab"></div>
    <div class="row sp"><div style="font-size:22px;font-weight:700">Log weight</div><button class="plainbtn" aria-label="Close" data-a="closeSheet">${svg(P.close, 20, 2)}</button></div>
    <label><span class="lbl">Date</span><input class="field" type="date" id="w-date" value="${today()}" max="${today()}"></label>
    <label><span class="lbl">Weight (lb)</span><input class="field" id="w-lb" inputmode="decimal" placeholder="${last || '165.0'}"></label>
    <div class="row" style="gap:10px"><button class="btn" data-a="saveWeight">Save</button><button class="btn out" data-a="closeSheet">Cancel</button></div>
  </div></div>`;
}

/* ---------- SETTINGS ---------- */
function settingsView() {
  const s = S.settings, order = [1, 2, 3, 4, 5, 6, 0];
  return `<div class="screen noNav">
  <div class="hdr"><button class="iconbtn" aria-label="Back" data-a="closeSettings">${svg(P.back, 22, 2)}</button><div class="mid"><div class="title">${s.setupDone ? 'Settings' : 'Welcome'}</div></div><div style="width:44px"></div></div>
  ${s.setupDone ? '' : `<div class="banner">${svg(P.bolt, 18, 1.5, 'currentColor')}<span class="small" style="font-weight:500">Set a calorie limit for each weekday and, if you like, your weights. You can change all of this later.</span></div>`}
  <div class="card pad gap12">
    <div><div class="h2">Calorie limit by weekday</div><div class="small muted">Each day keeps the limit it had when it passed, so changes never rewrite your history.</div></div>
    ${order.map(i => `<div class="row sp"><label for="lim-${i}" style="font-size:15px;font-weight:700;width:110px">${WEEKDAYS[i]}</label><input class="field" style="width:130px;text-align:right" id="lim-${i}" inputmode="numeric" value="${s.limits[i]}" data-change="setLimit" data-i="${i}"></div>`).join('')}
  </div>
  <div class="card pad gap12">
    <div class="h2">Goal</div>
    <div class="seg"><button class="${s.mode === 'lose' ? 'on' : ''}" data-a="setMode" data-m="lose">Lose weight</button><button class="${s.mode === 'maintain' ? 'on' : ''}" data-a="setMode" data-m="maintain">Maintain</button></div>
    <label><span class="lbl">Starting weight (lb)</span><input class="field" id="sw" inputmode="decimal" value="${s.startWeight == null ? '' : s.startWeight}" placeholder="e.g. 181" data-change="setWeights"></label>
    ${s.mode === 'lose' ? `<label><span class="lbl">Goal weight (lb)</span><input class="field" id="gw" inputmode="decimal" value="${s.goalWeight == null ? '' : s.goalWeight}" placeholder="e.g. 155" data-change="setWeights"></label>` : ''}
  </div>
  <div class="card pad gap12">
    <div><div class="h2">Your data</div><div class="small muted">Everything is stored only on this phone. Save a backup now and then, especially before clearing browser data or changing phones.</div></div>
    <button class="btn out" data-a="exportData">Save a backup</button>
    <label class="btn out" style="cursor:pointer">Restore from a backup<input type="file" accept="application/json,.json" class="hide" data-change="importData"></label>
    <button class="btn ghost" style="color:var(--rust)" data-a="resetAll">Erase everything</button>
  </div>
  <div class="card pad gap12">
    <div><div class="h2">Home-screen widget</div><div class="small muted">Optional. Shows your calories left on your iPhone home screen using the free Scriptable app. Only today's calorie total, checklist count and streak are copied to a private note in your own GitHub account. Food names, walks and weights stay on this phone.</div></div>
    ${W.on() ? `<div class="banner">${svg(P.check, 18, 2.2)}<span class="small" style="font-weight:500">Widget sync is on${W.cfg.last ? ' · last sent ' + new Date(W.cfg.last).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : ''}</span></div>
    ${W.cfg.err ? `<div class="small" style="color:var(--rust);font-weight:600">${esc(W.cfg.err)}</div>` : ''}
    <label><span class="lbl">Your widget code (paste this into the Scriptable script)</span><input class="field" readonly value="${esc(W.cfg.gist)}" onfocus="this.select()"></label>
    <button class="btn out" data-a="widgetSync">Send now</button>
    <button class="btn ghost" style="color:var(--rust)" data-a="widgetOff">Turn off widget sync</button>`
    : `<label><span class="lbl">GitHub token</span><input class="field" id="w-token" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ghp_..."></label>
    ${W.msg ? `<div class="small" style="color:var(--rust);font-weight:600">${esc(W.msg)}</div>` : ''}
    <button class="btn" data-a="widgetOn">${W.busy ? 'Working...' : 'Turn on widget sync'}</button>`}
  </div>
  <button class="btn" data-a="closeSettings">Done</button>
  </div>`;
}

/* ---------- WATCH (opens in YouTube so the channels get the views) ---------- */
function watchSheet() {
  const { which, opened } = ui.sheet, k = today(), v = pickVideo(k, which), D = day(k), done = !!(D && D[which]);
  const label = which === 'video' ? 'Daily video' : 'Daily meditation';
  const head = `<div class="grab"></div><div class="row sp"><div style="font-size:22px;font-weight:700">${label}</div><button class="plainbtn" aria-label="Close" data-a="closeSheet">${svg(P.close, 20, 2)}</button></div>`;
  if (!v) return `<div class="sheetwrap"><div class="bk" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-label="${label}">${head}<div class="empty">No videos available.</div></div></div>`;
  const link = (txt, cls) => `<a class="btn ${cls}" style="text-decoration:none" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener" data-a="linkOpened">${svg(P.video, 20, 2)}${txt}</a>`;
  let body;
  if (done) body = `<div class="banner">${svg(P.check, 20, 2.2)}<span>Checked off for today</span></div>${link('Watch again on YouTube', 'out')}`;
  else if (opened) body = `<div style="font-size:18px;font-weight:700;text-align:center;padding:4px 0">Did you finish it?</div><button class="btn" data-a="markDone" data-w="${which}">Yes, check it off</button><button class="btn out" data-a="watchAgain">Not yet</button>`;
  else body = `${link('Watch on YouTube', '')}<div class="small muted center">Opens in YouTube. Come back here when you are done and check it off.</div><button class="btn out" data-a="markDone" data-w="${which}">I already watched it</button>`;
  return `<div class="sheetwrap"><div class="bk" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-label="${label}">${head}
    <div class="card pad"><div style="font-size:19px;font-weight:700;line-height:1.3">${esc(v.t)}</div><div class="muted" style="font-size:14px;font-weight:500;margin-top:4px">${esc(v.c)} · YouTube</div></div>
    ${body}
    ${done ? '' : `<button class="linkbtn" style="color:var(--mid)" data-a="swapVideo" data-w="${which}">Pick a different one</button>`}
  </div></div>`;
}
function markDone(which) {
  ensureDay(today())[which] = true; save(); ui.sheet = null; render(); renderSheet(); toast('Checked off');
}

/* ---------- walking engine ---------- */
let watchId = null, wakeLock = null, lastSave = 0;
const hav = (a, b, c, d) => { const R = 6371000, r = x => x * Math.PI / 180, dLat = r(c - a), dLon = r(d - b); const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dLon / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
function onPos(p) {
  const w = S.activeWalk; if (!w || w.pausedAt) return;
  const { latitude: lat, longitude: lon, accuracy } = p.coords, t = p.timestamp || Date.now();
  w.acc = accuracy; w.gps = true;
  if (accuracy <= 50) {
    if (w.last) {
      const d = hav(w.last.lat, w.last.lon, lat, lon), dt = (t - w.last.t) / 1000;
      if (d >= 4) { if (dt <= 0 || d / dt < 12) w.dist += d; w.last = { lat, lon, t }; }  // under 4 m is GPS jitter; over about 27 mph is a jump, not a step
    } else w.last = { lat, lon, t };
  }
  if (Date.now() - lastSave > 3000) { save(); lastSave = Date.now(); }
  tickWalk();
}
function startGPS() {
  if (watchId != null || !navigator.geolocation) return;
  watchId = navigator.geolocation.watchPosition(onPos, err => { const e = $('#w-gps'); if (e) e.textContent = err.code === 1 ? 'Location is blocked. Allow it in Settings to track distance.' : 'Searching for GPS…'; }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 30000 });
}
function stopGPS() { if (watchId != null && navigator.geolocation) navigator.geolocation.clearWatch(watchId); watchId = null; releaseWake(); }
async function wake() { try { if ('wakeLock' in navigator && S.activeWalk && !S.activeWalk.pausedAt) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) { /* not available */ } }
function releaseWake() { try { if (wakeLock) wakeLock.release(); } catch (e) { /* ignore */ } wakeLock = null; }
function tickWalk() {
  const w = S.activeWalk; if (!w || ui.tab !== 'walk' || ui.screen) return;
  const miles = w.dist / 1609.344, el = elapsedOf(w);
  const set = (id, v) => { const e = $(id); if (e) e.textContent = v; };
  set('#w-mi', miles.toFixed(2)); set('#w-time', fmtDur(el)); set('#w-pace', fmtPace(el, miles));
  set('#w-gps', w.pausedAt ? 'Paused' : w.gps ? `GPS locked · about ${Math.round(w.acc)} m accuracy` : 'Searching for GPS…');
}
setInterval(tickWalk, 1000);

/* ---------- actions ---------- */
const A = {
  tab(d) { ui.tab = d.arg || d.t; ui.screen = null; if (ui.tab === 'food') ui.date = ui.date || today(); render(); window.scrollTo(0, 0); },
  goFoodToday() { ui.date = today(); ui.tab = 'food'; render(); window.scrollTo(0, 0); },
  openDay(d) { ui.date = d.k; ui.tab = 'food'; render(); window.scrollTo(0, 0); },
  shiftDate(d) { ui.date = addDays(ui.date, Number(d.n)); render(); },
  settings() { ui.screen = 'settings'; render(); window.scrollTo(0, 0); },
  closeSettings() { S.settings.setupDone = true; save(); ui.screen = null; render(); },
  openWatch(d) { ui.sheet = { type: 'watch', which: d.arg, opened: false }; renderSheet(); },
  linkOpened() { if (ui.sheet) ui.sheet.opened = true; },
  watchAgain() { if (ui.sheet) { ui.sheet.opened = false; renderSheet(); } },
  markDone(d) { markDone(d.w); },
  swapVideo(d) { delete (S.picks || {})[today() + ':' + d.w]; const D = ensureDay(today()); D[d.w] = false; save(); ui.sheet = { type: 'watch', which: d.w, opened: false }; render(); renderSheet(); },
  addSheet(d) { ui.sheet = { type: 'food', meal: d.m }; renderSheet(); setTimeout(() => { const e = $('#f-name'); if (e) e.focus(); }, 60); },
  addFood() {
    const n = $('#f-name'), c = $('#f-cal');
    if (!n.value.trim()) { toast('Type a food name'); n.focus(); return; }
    if (c.value.trim() === '' || !isFinite(Number(c.value))) { toast('Add the calories'); c.focus(); return; }
    addFood(ui.date, ui.sheet.meal, n.value, c.value); renderAll(); const e = $('#f-name'); if (e) e.focus();
  },
  useSug(d) { const s = suggestions(d.m, ($('#f-name') || {}).value)[Number(d.i)]; if (!s) return; addFood(ui.date, d.m, s.name, s.cal); renderAll(); toast('Added ' + s.name); },
  delFood(d) { removeFood(ui.date, d.m, d.id); renderAll(); },
  skipDay() { if (!confirm('Skip logging this day? It will show grey on your calendar and end your daily streak.')) return; ensureDay(ui.date).skipped = true; save(); render(); },
  unskip() { ensureDay(ui.date).skipped = false; save(); render(); },
  planSheet(d) { ui.sheet = { type: 'plan', k: d.k }; renderSheet(); },
  savePlan(d) {
    const k = $('#p-date').value, note = $('#p-note').value.trim();
    if (!k) { toast('Pick a date'); return; }
    if (k < today()) { toast('Pick today or a future date'); return; }
    if (d.orig && d.orig !== k) delete S.settings.planned[d.orig];
    S.settings.planned[k] = note; if (day(k)) day(k).skipped = false; save(); ui.sheet = null; render(); renderSheet(); toast('Day off planned');
  },
  unplan(d) { if (!confirm('Remove this planned day off?')) return; delete S.settings.planned[d.k]; save(); render(); },
  closeSheet() { ui.sheet = null; renderSheet(); },
  pseg(d) { ui.pseg = d.s; render(); },
  month(d) { const [y, m] = ui.month.split('-').map(Number), dt = new Date(y, m - 1 + Number(d.n), 1); ui.month = dt.getFullYear() + '-' + pad(dt.getMonth() + 1); render(); },
  allWalks() { ui.allWalks = !ui.allWalks; render(); },
  delWalk(d) { if (!confirm('Delete this walk?')) return; S.walks = S.walks.filter(w => w.id !== d.id); save(); render(); },
  weightSheet() { ui.sheet = { type: 'weight' }; renderSheet(); setTimeout(() => { const e = $('#w-lb'); if (e) e.focus(); }, 60); },
  saveWeight() { const lb = $('#w-lb').value, date = $('#w-date').value || today(); if (!logWeight(date, lb)) { toast('Enter your weight'); return; } ui.sheet = null; render(); renderSheet(); },
  delWeight(d) { if (!confirm('Delete this weigh-in?')) return; S.weights = S.weights.filter(w => w.id !== d.id); save(); render(); },
  startWalk() {
    S.activeWalk = { startedAt: Date.now(), pausedTotal: 0, pausedAt: null, dist: 0, last: null, gps: false, acc: 0 }; save();
    if (!navigator.geolocation) toast('This browser has no GPS. You can still add walks manually.');
    startGPS(); wake(); render();
  },
  pauseWalk() { S.activeWalk.pausedAt = Date.now(); save(); releaseWake(); render(); },
  resumeWalk() { const w = S.activeWalk; w.pausedTotal += Date.now() - w.pausedAt; w.pausedAt = null; w.last = null; save(); wake(); render(); },
  finishSheet() { ui.sheet = { type: 'finish' }; renderSheet(); },
  saveWalk() {
    const w = S.activeWalk; if (!w) return;
    const miles = w.dist / 1609.344, secs = elapsedOf(w);
    stopGPS(); addWalk(keyOf(new Date(w.startedAt)), miles, secs, false); S.activeWalk = null; save(); ui.sheet = null; render(); renderSheet(); toast('Walk saved');
  },
  discardWalk() { if (!confirm('Discard this walk? It will not be saved.')) return; stopGPS(); S.activeWalk = null; save(); ui.sheet = null; render(); renderSheet(); },
  manualSheet() { ui.sheet = { type: 'manual' }; renderSheet(); },
  saveManual() {
    const mi = parseFloat($('#m-mi').value), mn = parseFloat($('#m-min').value), date = $('#m-date').value || today();
    if (!(mi > 0) || !(mn > 0)) { toast('Enter miles and minutes'); return; }
    addWalk(date, mi, mn * 60, true); ui.sheet = null; render(); renderSheet(); toast('Walk added');
  },
  setMode(d) { S.settings.mode = d.m; save(); render(); },
  async widgetOn() { const el = $('#w-token'); const ok = await W.create(el ? el.value : ''); render(); toast(ok ? 'Widget sync is on' : 'Not turned on'); },
  async widgetSync() { toast('Sending...'); const ok = await W.sync(true); render(); toast(ok ? 'Sent' : 'Could not send'); },
  widgetOff() { if (!confirm('Turn off widget sync on this phone? Your widget will stop updating.')) return; W.off(); render(); toast('Widget sync is off'); },
  exportData() {
    const text = exportJSON(), name = `steady-backup-${today()}.json`;
    const file = new File([text], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'Steady backup' }).catch(() => { }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast('Backup saved');
  },
  resetAll() { if (!confirm('Erase all your food, walks and weights from this phone? This cannot be undone.')) return; if (!confirm('Really erase everything?')) return; stopGPS(); localStorage.removeItem(KEY); W.off(); S = fresh(); save(); ui.screen = 'settings'; ui.tab = 'today'; render(); }
};
const C = {
  pickDate(d, el) { if (el.value) { ui.date = el.value; render(); } },
  setLimit(d, el) { const v = Math.round(Number(el.value)); if (!(v > 0)) { el.value = S.settings.limits[d.i]; return; } lockPast(); S.settings.limits[d.i] = v; save(); },
  setWeights() { const sw = parseFloat(($('#sw') || {}).value), gw = parseFloat(($('#gw') || {}).value); S.settings.startWeight = isFinite(sw) ? sw : null; if ($('#gw')) S.settings.goalWeight = isFinite(gw) ? gw : null; save(); },
  importData(d, el) {
    const f = el.files[0]; if (!f) return;
    f.text().then(t => { if (!confirm('Replace everything on this phone with this backup?')) return; importJSON(t); lockPast(); ui.screen = null; ui.tab = 'today'; render(); toast('Backup restored'); }).catch(e => alert(e.message || 'Could not read that file.'));
  }
};
const I = {
  sugFilter(d, el) { const s = $('#sug'); if (s && ui.sheet) s.innerHTML = sugHTML(ui.sheet.meal, el.value); },
  manualPace() { const mi = parseFloat(($('#m-mi') || {}).value), mn = parseFloat(($('#m-min') || {}).value); const e = $('#m-pace'); if (e) e.textContent = mi > 0 && mn > 0 ? fmtPace(mn * 60, mi) + ' /mi' : '--'; }
};
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (el && A[el.dataset.a]) { if (el.tagName !== 'A') e.preventDefault(); A[el.dataset.a](el.dataset, el); } });
document.addEventListener('change', e => { const el = e.target.closest('[data-change]'); if (el && C[el.dataset.change]) C[el.dataset.change](el.dataset, el); });
document.addEventListener('input', e => { const el = e.target.closest('[data-input]'); if (el && I[el.dataset.input]) I[el.dataset.input](el.dataset, el); });

/* ---------- render ---------- */
function render() {
  const app = $('#app');
  let html;
  if (ui.screen === 'settings') html = settingsView();
  else html = ui.tab === 'today' ? todayView() : ui.tab === 'food' ? foodView() : ui.tab === 'walk' ? walkView() : progView();
  app.innerHTML = html;
}
function renderSheet() {
  const s = ui.sheet, el = $('#sheet');
  el.innerHTML = !s ? '' : s.type === 'food' ? foodSheet() : s.type === 'plan' ? planSheet() : s.type === 'manual' ? manualSheet() : s.type === 'weight' ? weightSheet() : s.type === 'finish' ? finishSheet() : s.type === 'watch' ? watchSheet() : '';
  document.body.style.overflow = s ? 'hidden' : '';
}
function renderAll() { const n = $('#f-name'), c = $('#f-cal'); render(); renderSheet(); }

/* a new day started while the app was open */
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (ui.loaded !== today()) { ui.loaded = today(); ui.date = today(); ui.month = today().slice(0, 7); lockPast(); save(); ui.sheet = null; renderSheet(); if (ui.screen !== 'settings') ui.screen = null; }
  if (S.activeWalk) { startGPS(); wake(); }
  W.schedule(500);
  render();
  if (ui.sheet && ui.sheet.type === 'watch') renderSheet();   // shows "Did you finish it?" after coming back from YouTube
});

/* start */
render();
if (S.activeWalk) { if (!S.activeWalk.pausedAt) startGPS(); }
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
