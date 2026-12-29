const KEY = 'harbin-trip-v1';
const $ = id => document.getElementById(id);
const UI = {
  title:['哈尔滨冰雪之旅','Harbin Winter Trip'], days:['📅 行程','📅 Days'], transport:['🚄 交通','🚄 Travel'],
  packing:['🧳 装备','🧳 Packing'], tips:['❄️ 贴士','❄️ Tips'], tickets:['🎫 票据','🎫 Tickets'], edit:['编辑','Edit'], finish:['完成','Done'],
  add:['＋ 添加','＋ Add'], del:['删除','Delete'], up:['上移','Up'], down:['下移','Down'], change:['修改','Change'],
  save:['保存','Save'], cancel:['取消','Cancel'], sure:['确定删除？','Delete this item?'],
  share:['复制分享码','Copy share code'], load:['导入分享码','Import share code'], reset:['恢复原始行程','Reset to original'],
  copied:['已复制。发给同伴，让他们点“导入分享码”。','Copied. Send it to your group; they tap "Import share code".'],
  paste:['粘贴分享码（会替换本机内容）','Paste the share code (replaces what is on this phone)'],
  bad:['分享码无效','Invalid share code'], resetSure:['放弃本机所有修改？','Discard all changes on this phone?'],
  nosave:['本机无法保存修改','This phone cannot save changes'],
  sync:['☁️ 保存并同步','☁️ Save & sync'], refresh:['🔄 刷新','🔄 Refresh'],
  askSave:['请输入群组密码','Enter the group passcode'],
  askView:['输入群组密码可查看司机和酒店信息（可留空）','Enter the group passcode to see driver and hotel details (or leave blank)'],
  badCode:['密码错误','Wrong passcode'],
  clash:['别人也修改了以下内容。确定：放弃你在这些部分的修改并同步其他内容。取消：暂不保存。','Someone else also changed these. OK: drop your changes there and sync the rest. Cancel: save nothing for now.'],
  synced:['已保存，大家刷新后可看到。','Saved. Others see it when they refresh.'],
  updated:['已是最新','Up to date'],
  kept:['已更新。你未保存的修改仍保留在本机。','Updated. Your unsaved changes are still on this phone.'],
  again:['刚刚有人保存了，请再点一次。','Someone just saved. Tap again.'],
  offline:['无法连接，请检查网络后再试。修改仍在本机。','Cannot connect. Check your internet and try again. Your changes are still on this phone.']
};

let lang = 'both', tab = 'days', editing = false;
const clone = o => JSON.parse(JSON.stringify(o));
const pair = p => Array.isArray(p) && p.length === 2 && p.every(s => typeof s === 'string');
const valid = s => !!s && ['days','transport','packing','tips'].every(k =>
  Array.isArray(s[k]) && s[k].every(i => i && pair(i.t) && (!i.b || pair(i.b)) && (!i.d || typeof i.d === 'string')));

let state = clone(DEFAULTS);
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (valid(saved)) state = saved;
  lang = localStorage.getItem(KEY + '-lang') || lang;
} catch (e) {}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (e) { alert(text(UI.nosave)); }
}
// single-line text in the chosen language(s)
function text(p) {
  const [zh, en] = p;
  if (lang === 'zh') return zh || en;
  if (lang === 'en') return en || zh;
  return zh && en && zh !== en ? zh + ' / ' + en : zh || en;
}
function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids.filter(Boolean));
  return n;
}
const btn = (label, fn, cls = '') => el('button', {type:'button', textContent:label, onclick:fn, className:cls});
function block(p, tag, cls) {
  const [zh, en] = p;
  if (lang !== 'both' || !zh || !en || zh === en) return el(tag, {className:cls, textContent:text(p)});
  return el('div', {}, el(tag, {className:cls, textContent:zh}), el(tag, {className:cls + ' alt', textContent:en}));
}
function today() {
  const n = new Date();
  return [n.getFullYear(), n.getMonth() + 1, n.getDate()].map(v => String(v).padStart(2, '0')).join('-');
}
function dateLabel(d) {
  const x = new Date(d + 'T00:00:00');
  if (isNaN(x)) return d;
  const week = x.toLocaleDateString(lang === 'en' ? 'en' : 'zh-CN', {weekday:'short'});
  return `${x.getMonth() + 1}/${x.getDate()} ${week}`;
}

function tools(list, i) {
  const move = step => { [list[i], list[i + step]] = [list[i + step], list[i]]; save(); render(); };
  return el('div', {className:'row'},
    btn(text(UI.change), () => openForm(list, i)),
    i > 0 && btn(text(UI.up), () => move(-1)),
    i < list.length - 1 && btn(text(UI.down), () => move(1)),
    btn(text(UI.del), () => { if (confirm(text(UI.sure))) { list.splice(i, 1); save(); render(); } }));
}

function card(item, list, i) {
  const c = el('div', {className:'card'});
  if (tab === 'packing') {
    const box = el('input', {type:'checkbox', checked:!!item.done, onchange:() => { item.done = box.checked; save(); render(); }});
    c.append(el('label', {className:'check' + (item.done ? ' done' : '')}, box, el('span', {textContent:text(item.t)})));
  } else {
    if (item.d) {
      c.append(el('div', {className:'date', textContent:dateLabel(item.d)}));
      if (item.d === today()) c.classList.add('today');
    }
    c.append(block(item.t, 'h2', ''), block(item.b || ['',''], 'p', 'body'));
  }
  if (editing) c.append(tools(list, i));
  return c;
}

function render() {
  $('title').textContent = lang === 'en' ? UI.title[1] : UI.title[0];
  $('editBtn').textContent = text(editing ? UI.finish : UI.edit).split(' / ')[0];
  $('editBtn').classList.toggle('on', editing);
  const next = {both:'zh', zh:'en', en:'both'};
  $('langs').replaceChildren(btn({both:'中/EN', zh:'中文', en:'EN'}[lang], () => {
    lang = next[lang];
    try { localStorage.setItem(KEY + '-lang', lang); } catch (e) {}
    render();
  }));
  $('nav').replaceChildren(...['days','transport','tickets','packing','tips'].map(k =>
    btn(lang === 'en' ? UI[k][1] : UI[k][0], () => { tab = k; render(); scrollTo(0, 0); if (k === 'tickets') openTickets(); }, k === tab ? 'on' : '')));
  const main = $('main');
  if (tab === 'tickets') return renderTickets(main);
  const list = state[tab];
  main.replaceChildren(...list.map((item, i) => card(item, list, i)));
  main.append(btn(text(UI.add), () => openForm(list, -1), 'add'));
  if (typeof syncReady === 'function' && syncReady()) main.append(el('div', {className:'row'},
    btn(text(UI.sync), saveAndSync), btn(text(UI.refresh), refresh)));
  if (editing) main.append(el('div', {className:'row'},
    btn(text(UI.share), shareCode), btn(text(UI.load), loadCode), btn(text(UI.reset), reset)));
}

function openForm(list, i) {
  const item = list[i] || {t:['',''], b:['',''], d:''};
  const fields = {};
  const field = (name, label, value, type) => {
    fields[name] = el(type === 'area' ? 'textarea' : 'input', type === 'area' ? {rows:4} : {type:type || 'text'});
    fields[name].value = value || '';
    return el('label', {textContent:label}, fields[name]);
  };
  const form = $('form');
  const parts = [];
  if (tab === 'days') parts.push(field('d', '日期 Date', item.d, 'date'));
  parts.push(field('tz', '标题（中文）', item.t[0]), field('te', 'Title (English)', item.t[1]));
  if (tab !== 'packing') parts.push(field('bz', '内容（中文）', item.b?.[0], 'area'), field('be', 'Details (English)', item.b?.[1], 'area'));
  parts.push(el('div', {className:'row'},
    btn(text(UI.save), () => {
      const v = k => (fields[k]?.value || '').trim();
      if (!v('tz') && !v('te')) { fields.tz.focus(); return; }
      const out = {t:[v('tz'), v('te')]};
      if (tab === 'packing') out.done = !!item.done; else out.b = [v('bz'), v('be')];
      if (tab === 'days') out.d = v('d');
      if (i < 0) list.push(out); else list[i] = out;
      if (tab === 'days') list.sort((a, b) => a.d.localeCompare(b.d));
      save(); $('dlg').close(); render();
    }),
    btn(text(UI.cancel), () => $('dlg').close())));
  form.replaceChildren(...parts);
  $('dlg').showModal();
}

const encode = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))));
const decode = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0))));

async function shareCode() {
  const code = encode(state);
  try { await navigator.clipboard.writeText(code); alert(text(UI.copied)); }
  catch (e) { prompt(text(UI.share), code); }
}
function loadCode() {
  const code = prompt(text(UI.paste));
  if (!code) return;
  try {
    const data = decode(code);
    if (!valid(data)) throw new Error('shape');
    state = data; save(); render();
  } catch (e) { alert(text(UI.bad)); }
}
function reset() {
  if (!confirm(text(UI.resetSure))) return;
  state = clone(DEFAULTS);
  try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '-sync'); } catch (e) {}
  render();
}

$('editBtn').onclick = () => { editing = !editing; render(); };
render();
addEventListener('load', () => { render(); autoPull(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
