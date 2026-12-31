(() => {
const c = document.currentScript.dataset, host = document.body.appendChild(document.createElement('div')), root = host.attachShadow({ mode: 'open' });
root.innerHTML = `<style>
*{box-sizing:border-box;font:14px/1.5 var(--font,Manrope,system-ui,sans-serif)}[hidden]{display:none!important}
button{cursor:pointer;border:1px solid #8885;border-radius:99px;padding:9px 16px;background:transparent;color:inherit}
.p{background:var(--ac,#2f6fe0);color:#fff;border:0}:focus-visible{outline:2px solid var(--ac,#2f6fe0);outline-offset:2px}
.open{position:fixed;right:16px;bottom:calc(72px + env(safe-area-inset-bottom));z-index:2147483000}
section{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));width:min(380px,calc(100% - 32px));height:min(580px,calc(100dvh - 40px));z-index:2147483001;display:flex;flex-direction:column;border-radius:22px;overflow:hidden;border:1px solid #8884;background:color-mix(in srgb,var(--bg2,Canvas) 88%,transparent);backdrop-filter:blur(24px) saturate(1.6);color:var(--tx,CanvasText);box-shadow:0 24px 60px #0004}
header,form{display:flex;gap:8px;padding:14px;align-items:center}header{justify-content:space-between;border-bottom:1px solid #8883}b{font-size:16px;font-weight:700}small{display:block;opacity:.65;font-size:12px}
.log{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:8px}.m{max-width:82%;padding:9px 13px;border-radius:16px 16px 16px 4px;background:#8882;white-space:pre-wrap;overflow-wrap:anywhere;align-self:flex-start}
.visitor{align-self:flex-end;border-radius:16px 16px 4px 16px;background:var(--ac,#2f6fe0);color:#fff}.quick{display:flex;flex-wrap:wrap;gap:6px}
input,textarea{color:inherit;background:#8881;border:1px solid #8885;border-radius:14px;padding:9px 12px;font-size:16px;min-width:0}textarea{flex:1;resize:none}.name{margin:0 14px}
@media(max-width:1100px){.open{bottom:calc(152px + env(safe-area-inset-bottom))}}
</style><button class="open p" aria-expanded="false">Chat</button>
<section role="dialog" aria-label="Chat with Hazik" hidden><header><div><b>Chat with Hazik</b><small>Messages go to his inbox. Return here for replies.</small></div><button class="x">Close</button></header>
<div class="log" aria-live="polite"></div><small class="err" role="alert" style="padding:0 14px"></small><input class="name" placeholder="Your name (optional)" aria-label="Your name" maxlength="80">
<form><textarea rows="2" maxlength="2000" placeholder="Write a message" aria-label="Message"></textarea><button class="p">Send</button></form></section>`;
const $ = s => root.querySelector(s), box = $('section'), log = $('.log'), ta = $('textarea'), openBtn = $('.open');
const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const token = store('hm-chat') || crypto.randomUUID(); store('hm-chat', token);
ta.value = store('hm-chat-draft') || ''; $('.name').value = store('hm-chat-name') || '';
let last = '', timer;
const el = (tag, text, cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });
function draw(list) {
  const unread = list.filter(m => m.sender === 'owner' && !m.seen).length;
  openBtn.textContent = unread && box.hidden ? `Chat (${unread} new)` : 'Chat';
  const sig = JSON.stringify(list); if (sig === last) return; last = sig;
  log.replaceChildren(...list.map((m, i) => {
    const d = el('div', m.body, 'm ' + m.sender);
    d.append(el('small', new Date(m.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) + (i === list.length - 1 && m.sender === 'visitor' ? (m.seen ? ', seen' : ', sent') : '')));
    return d;
  }));
  if (!list.length) {
    const q = el('div', '', 'quick');
    ['I want a website', 'I have a project question', 'Something is not working'].forEach(t => q.append(Object.assign(el('button', t), { onclick: () => { ta.value = t + ': '; ta.focus(); } })));
    log.append(el('p', 'Ask about a project or tell me what you need.'), q);
  }
  log.scrollTop = log.scrollHeight;
}
async function sync(body) {
  clearTimeout(timer);
  try {
    const r = await fetch(c.url + '/rest/v1/rpc/chat_sync', { method: 'POST', headers: { apikey: c.key, Authorization: 'Bearer ' + c.key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_token: token, p_body: body || null, p_name: $('.name').value || null, p_seen: !box.hidden && !document.hidden }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.message);
    $('.err').textContent = ''; draw(j); return true;
  } catch (e) { $('.err').textContent = e.message || 'No connection. Your draft is saved.'; return false; }
  finally { clearTimeout(timer); timer = setTimeout(() => sync(), box.hidden || document.hidden ? 30000 : 4000); }
}
const toggle = on => { box.hidden = !on; openBtn.hidden = on; openBtn.setAttribute('aria-expanded', on); last = ''; sync(); (on ? ta : openBtn).focus(); };
openBtn.onclick = () => toggle(true); $('.x').onclick = () => toggle(false);
box.onkeydown = e => { if (e.key === 'Escape') toggle(false); };
ta.oninput = () => store('hm-chat-draft', ta.value);
ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('form').requestSubmit(); } };
$('form').onsubmit = async e => { e.preventDefault(); const t = ta.value.trim(), b = $('form button'); if (!t || b.disabled) return; b.disabled = true; store('hm-chat-name', $('.name').value); if (await sync(t)) { ta.value = ''; store('hm-chat-draft', ''); } b.disabled = false; };
document.addEventListener('hm-chat', e => { toggle(true); ta.value = e.detail || ta.value; });
sync();
})();
