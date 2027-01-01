(() => {
const css = el('style', `#app{max-width:1100px;margin:auto}.tabs{display:flex;gap:6px;margin-bottom:18px}.tabs [aria-selected=true],.send{background:var(--ac);border-color:var(--ac);color:var(--bg)}
.chat{display:grid;grid-template-columns:260px minmax(0,1fr);gap:16px}@media(max-width:700px){.chat{grid-template-columns:1fr}}.pane{background:var(--card);border-radius:18px;padding:14px}
.thread{height:55vh;overflow:auto;display:flex;flex-direction:column;gap:8px}.thread p{margin:0;max-width:80%;align-self:flex-start;padding:10px 14px;border-radius:16px;background:var(--bg);white-space:pre-wrap}.thread .owner{align-self:flex-end;border:1px solid var(--ac)}`);
document.head.append(css);
const reports = el('div'); reports.append(...$('app').children);
const list = el('div', '', { className: 'pane' }), thread = el('div', '', { className: 'thread' }), ta = el('textarea', '', { rows: 2, maxLength: 2000, ariaLabel: 'Chat reply' }), send = el('button', 'Send message', { className: 'send', disabled: true });
const pane = el('div', '', { className: 'pane' }), chat = el('div', '', { className: 'chat', hidden: true }); pane.append(thread, ta, send); chat.append(list, pane);
const tabs = el('div', '', { className: 'tabs' }), a = el('button', 'Reports'), b = el('button', 'Chats');
const pick = isChat => { chat.hidden = !isChat; reports.hidden = isChat; a.setAttribute('aria-selected', !isChat); b.setAttribute('aria-selected', isChat); refresh(); };
a.onclick = () => pick(false); b.onclick = () => pick(true); tabs.append(a, b); $('app').append(tabs, reports, chat);
let open, chats = [];
async function refresh() {
  if ($('app').hidden || document.hidden) return;
  chats = check(await db.from('chats').select('*, chat_messages(*)').order('last_at', { ascending: false }).limit(30));
  const unread = c => c.chat_messages.filter(m => m.sender === 'visitor' && !m.seen).length;
  const total = chats.reduce((n, c) => n + unread(c), 0); b.textContent = total ? `Chats (${total})` : 'Chats';
  list.replaceChildren(...chats.map(c => el('button', `${c.name || 'Visitor ' + c.id.slice(0, 4)}${unread(c) ? ` (${unread(c)} new)` : ''}`, { className: 'row', onclick: async () => { open = c.id; ta.value = ''; send.disabled = false; check(await db.from('chat_messages').update({ seen: true }).eq('chat_id', c.id).eq('sender', 'visitor')); refresh(); } })));
  if (!chats.length) list.append(el('p', 'No chats yet.'));
  const c = chats.find(x => x.id === open);
  thread.replaceChildren(...(c ? c.chat_messages.sort((x, y) => x.id - y.id).map(m => el('p', m.body, { className: m.sender })) : [el('p', 'Choose a chat to read it.')]));
}
send.onclick = async () => { const body = ta.value.trim(); if (!body) return; send.disabled = true; try { check(await db.from('chat_messages').insert({ chat_id: open, body })); ta.value = ''; } finally { send.disabled = false; } refresh(); };
pick(false); setInterval(refresh, 5000);
})();
