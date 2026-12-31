(() => {
const wrap = el('section'); wrap.append(el('h2', 'Chats'));
const list = el('div'), thread = el('div'), ta = el('textarea', '', { rows: 3, maxLength: 2000, ariaLabel: 'Chat reply' }), send = el('button', 'Send message', { disabled: true });
wrap.append(list, thread, ta, send); $('app').append(wrap);
let open, busy;
async function refresh() {
  if (busy || $('app').hidden || document.hidden) return; busy = true;
  try {
    const chats = check(await db.from('chats').select('*, chat_messages(*)').order('last_at', { ascending: false }).limit(30));
    list.replaceChildren(...chats.map(c => {
      const n = c.chat_messages.filter(m => m.sender === 'visitor' && !m.seen).length;
      return el('button', `${c.name || 'Visitor'}${n ? ` (${n} new)` : ''}`, { className: 'row', onclick: async () => { open = c.id; ta.value = ''; send.disabled = false; check(await db.from('chat_messages').update({ seen: true }).eq('chat_id', c.id).eq('sender', 'visitor')); refresh(); } });
    }));
    if (!chats.length) list.append(el('p', 'No chats yet.'));
    const c = chats.find(x => x.id === open);
    thread.replaceChildren(...(c ? c.chat_messages.sort((a, b) => a.id - b.id).map(m => el('p', `${m.sender === 'owner' ? 'You' : c.name || 'Visitor'}: ${m.body}`)) : []));
  } finally { busy = false; }
}
send.onclick = async () => { const body = ta.value.trim(); if (!body) return; send.disabled = true; try { check(await db.from('chat_messages').insert({ chat_id: open, body })); ta.value = ''; } finally { send.disabled = false; } refresh(); };
setInterval(refresh, 5000); setTimeout(refresh, 1000);
})();
