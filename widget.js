/* Steady: optional home-screen widget sync (off unless you turn it on in Settings).
   Copies a tiny summary (today's calories and checklist) to a private GitHub gist of yours,
   so the Scriptable widget on your iPhone can read it. Your food names and weights are never sent. */
'use strict';
const WKEY = 'steady.widget';
const WFILE = 'steady-widget.json';
const W = {
  cfg: (() => { try { return JSON.parse(localStorage.getItem(WKEY)) || {}; } catch (e) { return {}; } })(),
  msg: '', busy: false, timer: null, lastSent: null,
  on() { return !!(this.cfg.token && this.cfg.gist); },
  store() { try { localStorage.setItem(WKEY, JSON.stringify(this.cfg)); } catch (e) { /* ignore */ } },
  summary() {
    const k = today(), c = checklist(k), planned = isPlanned(k), skipped = isSkipped(k);
    const budget = limitFor(k), eaten = totalOf(k);
    return {
      v: 1,
      date: k,
      weekday: WEEKDAYS[weekday(k)],
      limits: S.settings.limits.slice(),            // Sunday..Saturday, so the widget can show a new day's budget before you log
      budget, eaten, remaining: budget - eaten,
      state: status(k),                             // none | under | over | skipped | planned
      note: planned ? (S.settings.planned[k] || '') : '',
      done: [c.video, c.med, c.walk, c.cal].filter(x => x.done).length,
      streak: streak(),
      mode: S.settings.mode
    };
  },
  headers() { return { 'Authorization': 'Bearer ' + this.cfg.token, 'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json' }; },
  async create(token) {
    token = (token || '').trim();
    if (!token) { this.msg = 'Paste your GitHub token first.'; return false; }
    this.busy = true;
    try {
      const body = { description: 'Steady widget data (safe to delete)', public: false, files: { [WFILE]: { content: JSON.stringify(this.summary()) } } };
      const r = await fetch('https://api.github.com/gists', { method: 'POST', headers: { 'Authorization': 'Bearer ' + token, 'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (r.status === 401) { this.msg = 'GitHub did not accept that token. Check you copied all of it.'; return false; }
      if (r.status === 403 || r.status === 404) { this.msg = 'That token is missing the "gist" permission. Make a new one with only "gist" ticked.'; return false; }
      if (!r.ok) { this.msg = 'GitHub said no (code ' + r.status + '). Try again in a minute.'; return false; }
      const j = await r.json();
      this.cfg = { token, gist: j.id, last: Date.now(), err: '' };
      this.store(); this.lastSent = JSON.stringify(this.summary()); this.msg = '';
      return true;
    } catch (e) { this.msg = 'Could not reach GitHub. Check your connection and try again.'; return false; }
    finally { this.busy = false; }
  },
  off() { this.cfg = {}; try { localStorage.removeItem(WKEY); } catch (e) { /* ignore */ } this.msg = ''; clearTimeout(this.timer); },
  schedule(delay) { if (!this.on()) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.sync(), delay == null ? 1500 : delay); },
  async sync(force) {
    if (!this.on() || this.busy) return false;
    const s = this.summary(), sig = JSON.stringify(s);
    if (!force && sig === this.lastSent) return true;
    this.busy = true;
    try {
      const r = await fetch('https://api.github.com/gists/' + this.cfg.gist, { method: 'PATCH', headers: this.headers(), body: JSON.stringify({ files: { [WFILE]: { content: JSON.stringify({ ...s, updated: new Date().toISOString() }) } } }) });
      if (!r.ok) { this.cfg.err = r.status === 401 ? 'GitHub no longer accepts the token. Turn sync off and on again.' : 'Last sync failed (code ' + r.status + ').'; this.store(); return false; }
      this.lastSent = sig; this.cfg.last = Date.now(); this.cfg.err = ''; this.store(); return true;
    } catch (e) { this.cfg.err = 'Offline. It will sync next time you log something.'; this.store(); return false; }
    finally { this.busy = false; if (typeof ui !== 'undefined' && ui.screen === 'settings' && typeof render === 'function') render(); }
  }
};
