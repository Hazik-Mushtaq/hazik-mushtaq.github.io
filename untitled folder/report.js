(() => {
const c = document.currentScript.dataset, chatOn = c.project === 'portfolio' || 'key' in c;
const keyOk = c.key && c.key !== 'YOUR_ANON_KEY';
const host = document.body.appendChild(document.createElement('div')), root = host.attachShadow({ mode: 'open' });
const input = (n, label, extra = '') => `<label>${label}<input name="${n}" ${extra}></label>`;
const types = { bug: 'Bug', feedback: 'Feedback', feature: 'Feature', change: 'Change', usability: 'Usability', enquiry: 'Project', other: 'Other' };
root.innerHTML = `<style>
*{box-sizing:border-box;font-family:var(--font,Manrope,system-ui,sans-serif)}[hidden]{display:none!important}
:host{--a:var(--ac,#2f6fe0);--soft:color-mix(in srgb,currentColor 7%,transparent);--edge:color-mix(in srgb,currentColor 14%,transparent)}
button{cursor:pointer;border:0;background:var(--soft);color:inherit;border-radius:12px;padding:10px 14px;font-size:14px;font-weight:600}
.go{background:linear-gradient(135deg,var(--a),#6b4fe0);color:#fff}:focus-visible{outline:2px solid var(--a);outline-offset:2px}
.fab{position:fixed;right:20px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:2147483000;border-radius:99px;padding:15px 22px;box-shadow:0 12px 32px color-mix(in srgb,var(--a) 45%,transparent)}
.panel{position:fixed;right:20px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:2147483001;width:400px;height:min(660px,calc(100dvh - 40px));display:flex;flex-direction:column;overflow:hidden;border-radius:26px;border:1px solid var(--edge);background:var(--bg2,Canvas);color:var(--tx,CanvasText);color-scheme:light dark;box-shadow:0 30px 80px #0005;font-size:14px;line-height:1.5}
header{padding:20px 20px 14px;background:linear-gradient(135deg,color-mix(in srgb,var(--a) 20%,transparent),color-mix(in srgb,var(--pk,#ff4f93) 12%,transparent))}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}b{font-size:20px;letter-spacing:-.02em}small{display:block;opacity:.65;font-size:12px}
nav{display:flex;gap:4px;padding:4px;border-radius:16px;background:var(--soft)}nav button{flex:1;background:none}nav [aria-selected=true]{background:var(--bg2,Canvas);box-shadow:0 2px 8px #0002}
.view{flex:1;min-height:0;overflow:auto;padding:18px 20px}.chat{display:flex;flex-direction:column;padding:0}
.log{flex:1;overflow:auto;padding:18px 20px;display:flex;flex-direction:column;gap:10px}.m{align-self:flex-start;max-width:84%;padding:10px 14px;border-radius:18px 18px 18px 5px;background:var(--soft);white-space:pre-wrap;overflow-wrap:anywhere}
.visitor{align-self:flex-end;border-radius:18px 18px 5px 18px;background:var(--a);color:#fff}
.send{display:flex;gap:8px;padding:12px 14px;border-top:1px solid var(--edge)}.send textarea{flex:1;margin:0;resize:none}
label{display:block;margin:12px 0;font-weight:600}input,textarea{width:100%;margin-top:6px;padding:11px 13px;font-size:16px;color:inherit;background:var(--soft);border:1px solid var(--edge);border-radius:12px}
.chips{display:flex;flex-wrap:wrap;gap:6px}.chips label{margin:0}.chips input{position:absolute;opacity:0;width:1px}.chips span{display:block;padding:7px 13px;border-radius:99px;border:1px solid var(--edge);cursor:pointer}
.chips :checked+span{background:var(--a);border-color:var(--a);color:#fff}.chips :focus-visible+span{outline:2px solid var(--a);outline-offset:2px}
.hp{position:absolute;left:-9999px}.wide{width:100%;margin-top:8px}.err{padding:0 20px;color:var(--dn,#d33)}
ol{list-style:none;padding:0}li{border-left:3px solid var(--edge);padding:0 0 18px 16px;opacity:.5}li.done{border-color:var(--a);opacity:1}li.now{font-weight:700}
@media(max-width:1100px){.fab{right:14px;bottom:calc(96px + env(safe-area-inset-bottom))}}
@media(max-width:600px){.panel{right:0;left:0;bottom:0;width:auto;height:92dvh;border-radius:26px 26px 0 0}}
.panel{animation:in .28s cubic-bezier(.22,1,.36,1)}@keyframes in{from{opacity:0;transform:translateY(18px) scale(.97)}}@media(prefers-reduced-motion:reduce){.panel{animation:none}}
.panel.wider{width:min(760px,calc(100% - 40px));height:calc(100dvh - 40px)}@media(max-width:600px){.panel.wider{width:auto;height:100dvh;border-radius:0}.big{display:none}}
.card{display:block;width:100%;text-align:left;padding:17px 18px;margin-bottom:10px;border-radius:18px;border:1px solid var(--edge);transition:transform .15s,border-color .15s}.card:hover{transform:translateY(-2px);border-color:var(--a)}.card strong{display:block;font-size:16px}
.day{align-self:center;opacity:.55;font-size:12px}.tools{display:flex;gap:6px;padding:0 14px 8px}.tools button,.recent button{font-size:12px;padding:6px 11px;margin-right:4px}
</style>
<button class="fab go" aria-expanded="false">${chatOn ? 'Chat or report' : 'Report or request'}</button>
<div class="panel" role="dialog" aria-label="Help and contact" hidden>
<header><div class="top"><div><b>How can I help?</b><small>Everything goes straight to Hazik.</small></div><div><button class="big" aria-pressed="false">Expand</button> <button class="x">Close</button></div></div>
<nav role="tablist"><button role="tab" data-tab="home">Home</button>${chatOn ? '<button role="tab" data-tab="chat">Chat</button>' : ''}<button role="tab" data-tab="report">Report</button><button role="tab" data-tab="track">Track</button></nav></header>
<div class="view" data-view="home">${chatOn ? '<button class="card" data-go="chat"><strong>Start a conversation</strong><small>Ask about a project or a price</small></button>' : ''}<button class="card" data-go="enquiry"><strong>Plan a new project</strong><small>Share your idea, budget and timeline</small></button><button class="card" data-go="bug"><strong>Report a problem</strong><small>Get a reference and follow progress</small></button><button class="card" data-go="track"><strong>Track a report</strong><small>See its current step and replies</small></button><div class="recent"></div></div>
<div class="view chat" data-view="chat"><div class="log" aria-live="polite"></div><small class="err" role="alert"></small>
<div class="tools"><button class="alerts">Turn on alerts</button><button class="save">Save transcript</button></div><form class="send"><textarea rows="1" maxlength="2000" placeholder="Write a message" aria-label="Message"></textarea><button class="go">Send</button></form></div>
<div class="view" data-view="report"><form class="report">
<div class="chips" role="group" aria-label="Type">${Object.entries(types).map(([v, t], i) => `<label><input type="radio" name="category" value="${v}" ${i ? '' : 'checked'}><span>${t}</span></label>`).join('')}</div>
${input('title', 'Title', 'required minlength="3" maxlength="150"')}
<label>Details<textarea name="description" rows="5" required minlength="10" maxlength="5000"></textarea><small class="count"></small></label>
${input('name', 'Name (optional)', 'maxlength="100"')}${input('email', 'Email (for a reply)', 'type="email"')}
<div class="more">${input('organisation', 'Organisation (optional)')}${input('budget', 'Budget (optional)')}${input('timeline', 'Timeline (optional)')}</div>
<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<button class="go wide">Send report</button><p role="status"></p></form></div>
<div class="view" data-view="track"><label>Reference<input class="ref" placeholder="HM-..."></label><button class="go wide check">Check status</button><div class="result" aria-live="polite"></div></div></div>`;
const $ = s => root.querySelector(s), all = s => root.querySelectorAll(s);
const panel = $('.panel'), fab = $('.fab'), f = $('.report'), log = $('.log'), ta = $('.send textarea');
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const node = (tag, text, cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });
const when = d => new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
const rk = 'hm-ref-' + c.project, dk = 'hm-draft-' + c.project, keep = ['category', 'title', 'description'];
let seen = null, alerts = false, history = [], tab = 'home', timer, busy;
const token = store('hm-chat') || crypto.randomUUID(); store('hm-chat', token);
function show(name) {
  tab = name;
  all('[data-view]').forEach(v => v.hidden = v.dataset.view !== name);
  all('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === name));
  if (name === 'home') { const refs = JSON.parse(store(rk + '-all') || '[]'); $('.recent').replaceChildren(...(refs.length ? [node('small', 'Your recent reports'), ...refs.map(r => Object.assign(node('button', r), { onclick: () => { $('.ref').value = r; show('track'); } }))] : [])); }
  if (name === 'chat') sync(); if (name === 'track') track();
}
function open(on, name) { panel.hidden = !on; fab.hidden = on; fab.setAttribute('aria-expanded', on); if (on) show(name || tab); else fab.focus(); }
function draw(list) {
  const unread = list.filter(m => m.sender === 'owner' && !m.seen).length;
  fab.textContent = unread && panel.hidden ? `${unread} new ${unread > 1 ? 'replies' : 'reply'}` : 'Chat or report';
  history = list;
  const latest = list.filter(m => m.sender === 'owner').at(-1)?.id || 0;
  if (alerts && seen !== null && latest > seen && (document.hidden || panel.hidden)) { try { new Notification('Hazik replied'); } catch {} }
  seen = latest;
  const sig = JSON.stringify(list); if (log.dataset.sig === sig) return; log.dataset.sig = sig;
  let day = '';
  log.replaceChildren(...list.flatMap(m => { const label = new Date(m.created_at).toLocaleDateString([], { dateStyle: 'medium' }), head = label === day ? [] : [node('div', label, 'day')]; day = label; const d = node('div', m.body, 'm ' + m.sender); d.append(node('small', when(m.created_at) + (m.sender === 'visitor' ? (m.seen ? ', seen' : ', sent') : ''))); return [...head, d]; }));
  if (!list.length) log.append(node('div', 'Hello. Ask about a project or tell me what you need.', 'm'), ...['I want a website', 'I have a project question'].map(t => Object.assign(node('button', t), { onclick: () => { ta.value = t + ': '; ta.focus(); } })));
  log.scrollTop = log.scrollHeight;
}
async function sync(body) {
  if (!chatOn) return false;
  const err = $('.err');
  if (!keyOk) { err.textContent = 'Chat is unavailable right now. Please use Report instead.'; console.warn('Chat: set data-key on the report.js script tag to your Supabase anon key.'); return false; }
  if (busy && !body) return false;
  busy = true; clearTimeout(timer);
  try {
    const res = await fetch(new URL(c.endpoint).origin + '/rest/v1/rpc/chat_sync', { method: 'POST', headers: { apikey: c.key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_token: token, p_body: body || null, p_seen: !panel.hidden && tab === 'chat' && !document.hidden }) });
    const j = await res.json(); if (!res.ok) throw new Error(j.message || 'Chat error ' + res.status);
    err.textContent = ''; draw(j); return true;
  } catch (e) { err.textContent = e.message; return false; }
  finally { busy = false; clearTimeout(timer); timer = setTimeout(sync, panel.hidden ? 30000 : 4000); }
}
const post = async body => {
  const res = await fetch(c.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, project: c.project }) });
  const j = await res.json(); if (!res.ok) throw new Error(j.error); return j;
};
async function track() {
  const box = $('.result'), ref = $('.ref').value.trim();
  if (!ref) return;
  box.textContent = 'Checking…';
  try {
    const r = await post({ action: 'track', ref });
    const steps = [['new', 'Delivered'], ['reviewing', 'Being reviewed'], ['in_progress', 'Being worked on'], r.status === 'closed' ? ['closed', 'Closed'] : ['completed', 'Completed']];
    const now = steps.findIndex(s => s[0] === r.status), list = node('ol', '');
    steps.forEach(([s, label], i) => {
      const at = s === 'new' ? r.created_at : [...r.history].reverse().find(h => h.status === s)?.at;
      const li = node('li', label, (at || i === now ? 'done' : '') + (i === now ? ' now' : ''));
      if (at) li.append(node('small', when(at)));
      list.append(li);
    });
    const copy = Object.assign(node('button', 'Copy reference'), { onclick: async () => { try { await navigator.clipboard.writeText(r.ref); copy.textContent = 'Copied'; } catch { copy.textContent = r.ref; } } });
    box.replaceChildren(node('p', r.ref + ': ' + r.title), list, copy, ...(r.replies.length ? r.replies.map(m => node('p', m.body + '\n' + when(m.created_at), 'm')) : [node('p', 'No reply yet. Check back here.')]));
  } catch (e) { box.textContent = e.message || 'Could not check. Try again.'; }
}
const form = () => { const q = f.category.value === 'enquiry'; $('.more').hidden = !q; f.email.required = q; $('.count').textContent = f.description.value.length + ' of 5000 characters'; };
try { const s = JSON.parse(store(dk) || '{}'); keep.forEach(k => { if (s[k]) f[k].value = s[k]; }); } catch {}
form();
f.oninput = f.onchange = () => { form(); store(dk, JSON.stringify(Object.fromEntries(keep.map(k => [k, f[k].value])))); };
f.onsubmit = async e => {
  e.preventDefault();
  const btn = f.querySelector('.go'), out = $('[role=status]');
  btn.disabled = true; out.textContent = 'Sending…';
  try {
    const j = await post({ ...Object.fromEntries(new FormData(f)), version: c.version || '', page: location.pathname + location.hash.split('?')[0] });
    f.reset(); form(); store(dk, '{}'); out.textContent = ''; $('.ref').value = j.ref; store(rk, j.ref); store(rk + '-all', JSON.stringify([j.ref, ...JSON.parse(store(rk + '-all') || '[]')].slice(0, 5))); show('track');
  } catch (e) { out.textContent = e.message || 'Could not send. Check your connection.'; }
  btn.disabled = false;
};
ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('.send').requestSubmit(); } };
$('.send').onsubmit = async e => { e.preventDefault(); const t = ta.value.trim(), b = $('.send .go'); if (!t || b.disabled) return; b.disabled = true; if (await sync(t)) ta.value = ''; b.disabled = false; };
$('.ref').value = store(rk) || '';
$('.check').onclick = track;
all('[data-go]').forEach(b => b.onclick = () => { const g = b.dataset.go; if (g === 'bug' || g === 'enquiry') { f.category.value = g; form(); show('report'); } else show(g); });
$('.big').onclick = e => { const on = panel.classList.toggle('wider'); e.target.textContent = on ? 'Shrink' : 'Expand'; e.target.setAttribute('aria-pressed', on); };
$('.alerts').hidden = !('Notification' in window);
$('.alerts').onclick = async e => { try { alerts = await Notification.requestPermission() === 'granted'; } catch { alerts = false; } e.target.textContent = alerts ? 'Alerts on while this page is open' : 'Alerts blocked'; };
$('.save').onclick = () => { if (!history.length) return; const url = URL.createObjectURL(new Blob([history.map(m => `${when(m.created_at)} ${m.sender === 'owner' ? 'Hazik' : 'You'}: ${m.body}`).join('\n')], { type: 'text/plain' })); Object.assign(document.createElement('a'), { href: url, download: 'chat.txt' }).click(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
all('[data-tab]').forEach(b => b.onclick = () => show(b.dataset.tab));
fab.onclick = () => open(true);
$('.x').onclick = () => open(false);
panel.onkeydown = e => { if (e.key === 'Escape') open(false); };
document.addEventListener('click', e => { const t = e.target.closest('[data-report]'); if (t) { e.preventDefault(); if (t.dataset.report) f.category.value = t.dataset.report; form(); open(true, 'report'); } });
if (chatOn) sync();
})();
