// Shared copy in Supabase. Sections are merged one by one; packing ticks stay on each phone.
const SECTIONS = ['days','transport','packing','tips'];
const META = KEY + '-sync';
const syncReady = () => !!(SYNC.url && SYNC.key);
let syncing = false;

function meta() {
  try { return JSON.parse(localStorage.getItem(META)) || {}; } catch (e) { return {}; }
}
function setMeta(m) {
  try { localStorage.setItem(META, JSON.stringify(m)); } catch (e) {}
}
// comparable / uploadable form of a section: fixed key order, no ticks
const shared = list => list.map(i => {
  const o = {t:i.t};
  if (i.b) o.b = i.b;
  if (i.d !== undefined) o.d = i.d;
  return o;
});
const same = (a, b) => JSON.stringify(shared(a)) === JSON.stringify(shared(b));
const goodSection = list => Array.isArray(list) && list.every(i =>
  i && pair(i.t) && (!i.b || pair(i.b)) && (!i.d || typeof i.d === 'string'));

async function rpc(name, body) {
  const headers = {apikey:SYNC.key, 'Content-Type':'application/json'};
  if (SYNC.key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + SYNC.key;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15000);
  try {
    const res = await fetch(`${SYNC.url}/rest/v1/rpc/${name}`, {method:'POST', headers, body:JSON.stringify(body), signal:ctl.signal});
    const out = await res.json();
    if (!res.ok) throw new Error(out.message || res.status);
    return out;
  } finally { clearTimeout(timer); }
}

// Take the shared copy for every section not edited on this phone.
// Returns the sections edited both here and by someone else.
function merge(remote) {
  const m = meta();
  const base = m.base || {};
  const conflicts = [];
  for (const k of SECTIONS) {
    if (!goodSection(remote[k])) continue;
    const was = base[k] || DEFAULTS[k];
    if (same(state[k], was) || same(state[k], remote[k])) adopt(k, remote[k]), base[k] = shared(remote[k]);
    else if (!same(remote[k], was)) conflicts.push(k);
  }
  setMeta({...m, base});
  save();
  return conflicts;
}
function adopt(k, list) {
  const ticked = new Set(state[k].filter(i => i.done).map(i => i.t.join('|')));
  state[k] = shared(clone(list));
  if (k === 'packing') state[k].forEach(i => i.done = ticked.has(i.t.join('|')));
}
// Replace this phone's edits in these sections with the shared copy.
function takeTheirs(keys, remote) {
  const m = meta();
  for (const k of keys) { adopt(k, remote[k]); m.base[k] = shared(remote[k]); }
  setMeta(m);
  save();
}

function fail(e) {
  if (/bad passcode/.test(e.message)) {
    setMeta({...meta(), code:''});
    alert(text(UI.badCode));
  } else if (/version conflict/.test(e.message)) alert(text(UI.again));
  else alert(text(UI.offline));
}
function askCode(label) {
  const code = meta().code || (prompt(text(label)) || '').trim();
  return code;
}

async function pull(code) {
  const out = await rpc('get_trip', {p_code:code});
  const conflicts = merge(out.data || {});
  if (code) setMeta({...meta(), code});
  return {...out, conflicts};
}

async function run(job) {
  if (syncing) return;
  syncing = true;
  try { await job(); } catch (e) { fail(e); }
  syncing = false;
  render();
}

const saveAndSync = () => run(async () => {
  const code = askCode(UI.askSave);
  if (!code) return;
  const out = await pull(code);
  if (out.conflicts.length) {
    const names = out.conflicts.map(k => text(UI[k])).join(', ');
    if (!confirm(text(UI.clash) + '\n' + names)) return;
    takeTheirs(out.conflicts, out.data);
  }
  const data = Object.fromEntries(SECTIONS.map(k => [k, shared(state[k])]));
  await rpc('save_trip', {p_code:code, p_data:data, p_version:out.version});
  setMeta({...meta(), base:data});
  alert(text(UI.synced));
});

const refresh = () => run(async () => {
  const code = askCode(UI.askView);
  const out = await pull(code);
  alert(text(out.conflicts.length ? UI.kept : UI.updated));
});

// quiet update when the page opens or comes back to the front
async function autoPull() {
  if (!syncReady() || syncing || $('dlg').open) return;
  try { await pull(meta().code || ''); render(); } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) autoPull(); });
