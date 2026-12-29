// E-tickets: shared through Supabase (passcode required), copied onto each phone for offline use.
const TICKET_TEXT = {
  add:['＋ 新相册（选图片或PDF）','＋ New album (pick image or PDF)'],
  more:['＋ 添加到此相册','＋ Add to this album'], album:['相册名称（例如：冰雪大世界）','Album name (e.g. Ice and Snow World)'],
  other:['其他','Other'], load:['🔄 下载/更新电子票','🔄 Load / update tickets'],
  none:['这台手机还没有电子票。','No tickets on this phone yet.'], busy:['处理中…','Working…'],
  view:['查看','View'], close:['关闭','Close'], save:['分享 / 保存','Share / save'],
  name:['给这张票起个名字','Name this ticket'],
  big:['文件太大（PDF 最大 3MB）','File is too large (PDF up to 3 MB)'],
  full:['电子票已达上限，请先删除一些。','Ticket limit reached. Delete some first.'],
  type:['只支持图片和PDF','Images and PDF only'],
  setup:['电子票功能尚未在数据库开通。','E-ticket storage is not set up in the database yet.'],
  sure:['为所有人删除这张票？','Delete this ticket for everyone?']
};
const MAX_BYTES = 3 * 1024 * 1024;
let tickets = [], ticketsBusy = false;
const openAlbums = new Set(), urls = new Map();
// the album is kept in front of the ticket name, on its own line
const albumOf = t => t.name.includes('\n') ? t.name.split('\n')[0] : '';
const titleOf = t => t.name.split('\n').pop();
const urlOf = t => urls.get(t.id) || urls.set(t.id, URL.createObjectURL(t.blob)).get(t.id);

// phone copy (IndexedDB, because files are too big for localStorage)
function store(mode, job) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('harbin-tickets', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('files', {keyPath:'id'});
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('files', mode);
      const req = job(tx.objectStore('files'));
      tx.oncomplete = () => { db.close(); resolve(req.result); };
      tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}
const stored = () => store('readonly', s => s.getAll());

const toBlob = (b64, mime) => new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], {type:mime});
const toBase64 = blob => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(r.result.split(',')[1]);
  r.onerror = () => reject(r.error);
  r.readAsDataURL(blob);
});
// phone photos are several MB; shrink them, keeping enough detail to scan a QR code
async function shrink(file) {
  if (!file.type.startsWith('image/') || file.size <= 800 * 1024) return file;
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 2200 / Math.max(img.width, img.height));
  const c = el('canvas', {width:Math.round(img.width * scale), height:Math.round(img.height * scale)});
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height);
  return new Promise(resolve => c.toBlob(resolve, 'image/jpeg', 0.85));
}

async function syncTickets(code) {
  const remote = await rpc('list_tickets', {p_code:code});
  setMeta({...meta(), code});
  const have = new Set((await stored()).map(t => t.id));
  for (const t of remote) {
    if (have.has(t.id)) continue;
    const data = await rpc('get_ticket', {p_code:code, p_id:t.id});
    if (data) await store('readwrite', s => s.put({...t, blob:toBlob(data, t.mime)}));
  }
  const keep = new Set(remote.map(t => t.id));
  for (const id of have) if (!keep.has(id)) await store('readwrite', s => s.delete(id));
}

function ticketFail(e) {
  if (/could not find the function|does not exist/i.test(e.message)) alert(text(TICKET_TEXT.setup));
  else if (/too large/.test(e.message)) alert(text(TICKET_TEXT.big));
  else if (/too many/.test(e.message)) alert(text(TICKET_TEXT.full));
  else fail(e);
}
async function ticketJob(job) {
  if (ticketsBusy) return;
  ticketsBusy = true;
  render();
  try { await job(); } catch (e) { ticketFail(e); }
  try { tickets = await stored(); } catch (e) {}
  ticketsBusy = false;
  render();
}

const loadTickets = () => ticketJob(async () => {
  const code = askCode(UI.askSave);
  if (code) await syncTickets(code);
});

function addTicket(album) {
  const input = el('input', {type:'file', accept:'image/*,application/pdf'});
  input.onchange = () => ticketJob(async () => {
    const file = input.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.type.startsWith('image/')) return alert(text(TICKET_TEXT.type));
    const blob = await shrink(file);
    if (blob.size > MAX_BYTES) return alert(text(TICKET_TEXT.big));
    const group = album ?? (prompt(text(TICKET_TEXT.album)) || '').trim().slice(0, 80);
    if (album === undefined && !group) return;
    const name = (prompt(text(TICKET_TEXT.name), file.name.replace(/\.[^.]+$/, '')) || '').trim().slice(0, 100);
    if (!name) return;
    const code = askCode(UI.askSave);
    if (!code) return;
    await rpc('add_ticket', {p_code:code, p_name:group ? group + '\n' + name : name, p_mime:blob.type, p_data:await toBase64(blob)});
    openAlbums.add(group);
    await syncTickets(code);
  });
  input.click();
}

const removeTicket = id => {
  if (!confirm(text(TICKET_TEXT.sure))) return;
  ticketJob(async () => {
    const code = askCode(UI.askSave);
    if (!code) return;
    await rpc('delete_ticket', {p_code:code, p_id:id});
    await syncTickets(code);
  });
};

function viewTicket(t) {
  const url = urlOf(t), name = titleOf(t);
  const file = new File([t.blob], name + (t.mime === 'application/pdf' ? '.pdf' : '.jpg'), {type:t.mime});
  const dlg = $('dlg');
  const body = t.mime.startsWith('image/')
    ? el('img', {src:url, alt:name, className:'ticket'})
    : el('p', {}, el('a', {href:url, target:'_blank', textContent:'📄 PDF — ' + text(TICKET_TEXT.view)}));
  $('form').replaceChildren(el('h2', {textContent:name}), body, el('div', {className:'row'},
    navigator.canShare?.({files:[file]}) && btn(text(TICKET_TEXT.save), () => navigator.share({files:[file]}).catch(() => {})),
    btn(text(TICKET_TEXT.close), () => dlg.close())));
  dlg.showModal();
}

function ticketItem(t) {
  const image = t.mime.startsWith('image/');
  return el('div', {className:'item'},
    el('strong', {textContent:(image ? '' : '📄 ') + titleOf(t)}),
    image && el('img', {src:urlOf(t), alt:titleOf(t), className:'ticket', onclick:() => viewTicket(t)}),
    el('div', {className:'row'},
      btn(text(TICKET_TEXT.view), () => viewTicket(t)),
      editing && btn(text(UI.del), () => removeTicket(t.id))));
}

// one collapsible card per album: tap the title to show its tickets, tap again to hide
function albumCard(album, list) {
  const open = openAlbums.has(album);
  const title = (open ? '▾ ' : '▸ ') + (album || text(TICKET_TEXT.other)) + ` (${list.length})`;
  const head = btn(title, () => { open ? openAlbums.delete(album) : openAlbums.add(album); render(); }, 'album');
  head.setAttribute('aria-expanded', open);
  return el('div', {className:'card'}, head,
    ...(open ? list.map(ticketItem) : []),
    open && !ticketsBusy && el('div', {className:'row'}, btn(text(TICKET_TEXT.more), () => addTicket(album))));
}

function renderTickets(main) {
  const albums = new Map();
  for (const t of tickets) albums.set(albumOf(t), [...(albums.get(albumOf(t)) || []), t]);
  main.replaceChildren(...[...albums].map(([album, list]) => albumCard(album, list)));
  if (!tickets.length) main.append(el('p', {className:'alt', textContent:text(TICKET_TEXT.none)}));
  if (ticketsBusy) return main.append(el('p', {className:'alt', textContent:text(TICKET_TEXT.busy)}));
  main.append(btn(text(TICKET_TEXT.add), () => addTicket(), 'add'),
    el('div', {className:'row'}, btn(text(TICKET_TEXT.load), loadTickets)));
}

// show what is on the phone, then quietly update if this phone already knows the passcode
async function openTickets() {
  try { tickets = await stored(); } catch (e) {}
  render();
  const code = meta().code;
  if (!code || !syncReady() || ticketsBusy) return;
  try { await syncTickets(code); tickets = await stored(); render(); } catch (e) {}
}
addEventListener('load', openTickets);
