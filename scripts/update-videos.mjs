// Adds new YouTube Shorts from your chosen channels to videos.js.
// Runs on GitHub (see update-videos-workflow.yml). Needs Node 18 or newer, no packages.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(root, 'scripts/channels.json'), 'utf8'));
const blockFile = join(root, 'scripts/blocklist.txt');
const blocked = new Set(existsSync(blockFile) ? readFileSync(blockFile, 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')) : []);
const HEADERS = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'accept-language': 'en-US,en;q=0.9', cookie: 'CONSENT=YES+1; SOCS=CAI' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rx = list => new RegExp(list.join('|'), 'i');
const decode = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));

export async function channelId(handle, f = fetch) {
  const res = await f(`https://www.youtube.com/@${handle}`, { headers: HEADERS });
  const html = await res.text();
  const m = html.match(/"externalId":"(UC[\w-]{22})"/) || html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/) || html.match(/"channelId":"(UC[\w-]{22})"/);
  return m ? m[1] : null;
}
export async function latest(id, f = fetch) {
  const res = await f(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, { headers: HEADERS });
  if (!res.ok) throw new Error('feed ' + res.status);
  const xml = await res.text();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(e => ({
    id: (e[1].match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/) || [])[1],
    title: decode(((e[1].match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '').trim())
  })).filter(v => v.id && v.title);
}
// A Short answers 200 at /shorts/ID. A normal video redirects to /watch.
export async function isShort(id, f = fetch) {
  const res = await f(`https://www.youtube.com/shorts/${id}`, { headers: HEADERS, redirect: 'manual' });
  return res.status === 200;
}
export function accept(title, ch, c) {
  if (rx(ch.kind === 'meditation' ? c.meditationDeny : c.motivationDeny).test(title)) return false;
  if (ch.kind === 'meditation' && !rx(c.meditationAllow).test(title)) return false;
  return true;
}
export function merge(videos, additions) {
  const out = { meditation: [...videos.meditation], motivation: [...videos.motivation] };
  const have = new Set([...out.meditation, ...out.motivation].map(v => v.id));
  for (const a of additions) { if (have.has(a.id)) continue; have.add(a.id); out[a.kind].unshift({ id: a.id, t: a.title, c: a.name }); } // newest go to the front so you see them soon
  return out;
}
export async function run({ f = fetch, file = join(root, 'videos.js'), log = console.log, delay = 400 } = {}) {
  const src = readFileSync(file, 'utf8');
  const videos = JSON.parse(src.replace(/^window\.VIDEOS=/, '').replace(/;\s*$/, ''));
  const known = new Set([...videos.meditation, ...videos.motivation].map(v => v.id));
  const additions = []; let failed = 0;
  for (const ch of cfg.channels) {
    try {
      const id = await channelId(ch.handle, f);
      if (!id) throw new Error('could not find the channel id');
      const entries = await latest(id, f); let added = 0;
      for (const e of entries) {
        if (added >= cfg.maxNewPerChannelPerRun) break;
        if (known.has(e.id) || blocked.has(e.id) || !accept(e.title, ch, cfg)) continue;
        await sleep(delay);
        if (!(await isShort(e.id, f))) continue;
        additions.push({ ...e, kind: ch.kind, name: ch.name }); known.add(e.id); added++;
        log(`+ ${ch.name}: ${e.title}`);
      }
      log(`${ch.name}: ${entries.length} recent, ${added} added`);
    } catch (err) { failed++; log(`! ${ch.name}: ${err.message}`); }
  }
  if (failed === cfg.channels.length) throw new Error('Every channel failed. YouTube may be blocking this check.');
  if (additions.length) writeFileSync(file, 'window.VIDEOS=' + JSON.stringify(merge(videos, additions)) + ';\n');
  log(additions.length ? `Added ${additions.length} new videos.` : 'Nothing new.');
  return additions;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) run().catch(e => { console.error(e.message); process.exit(1); });
