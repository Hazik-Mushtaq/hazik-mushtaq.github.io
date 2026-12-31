(() => {
const c = document.currentScript.dataset;
const host = document.body.appendChild(document.createElement('div'));
const root = host.attachShadow({ mode: 'open' });
const field = (n, label, extra = '') => `<label>${label}<input name="${n}" ${extra}></label>`;
root.innerHTML = `<style>
*{box-sizing:border-box;font:14px/1.5 system-ui,sans-serif}
.open{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483000}
button{padding:10px 18px;border-radius:8px;border:0;background:#1f4fbf;color:#fff;cursor:pointer}
dialog{width:min(440px,calc(100% - 24px));border:1px solid #8886;border-radius:14px;padding:24px;box-shadow:0 24px 60px #0005;background:Canvas;color:CanvasText;color-scheme:light dark}
label{display:block;margin:10px 0}input,textarea,select{width:100%;margin-top:4px;padding:9px;border:1px solid #8888;border-radius:8px;background:Field;color:FieldText;font-size:16px}
.x{background:none;color:inherit;float:right}.hp{position:absolute;left:-9999px}[hidden]{display:none}@media(max-width:1100px){.open{bottom:calc(96px + env(safe-area-inset-bottom))}}
.tab{background:none;color:inherit;border:1px solid #8888;margin-bottom:8px}ol{list-style:none;padding:0}li{border-left:3px solid #8885;padding:0 0 16px 16px;opacity:.55}li.done{border-color:#1f4fbf;opacity:1}li.now{font-weight:700}li span{display:block;font-weight:400;opacity:.8}.msg{white-space:pre-wrap;border:1px solid #8886;border-radius:8px;padding:10px}
dialog::backdrop{background:#0006;backdrop-filter:blur(6px)}small{display:block;opacity:.65}
</style><button class="open">Report or request</button>
<dialog aria-label="Send a report"><button class="x" type="button">Close</button><h2>Reports</h2><button type="button" class="tab">Track a report</button>
<div class="track" hidden><label>Reference<input class="ref" placeholder="HM-..."></label><button type="button" class="check">Check status</button><div class="result" aria-live="polite"></div></div><form>
<label>Type<select name="category"><option value="bug">Bug</option><option value="feedback">Feedback</option><option value="feature">Feature request</option><option value="change">Change request</option><option value="usability">Usability problem</option><option value="enquiry">Project enquiry</option><option value="other">Other</option></select></label>
${field('title', 'Title', 'required minlength="3" maxlength="150"')}
<label>Details<textarea name="description" rows="5" required minlength="10" maxlength="5000"></textarea></label>
${field('name', 'Name (optional)', 'maxlength="100"')}${field('email', 'Email (optional, for a reply)', 'type="email"')}
<div class="more">${field('organisation', 'Organisation (optional)')}${field('budget', 'Budget (optional)')}${field('timeline', 'Timeline (optional)')}</div>
<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<button>Send report</button><p role="status"></p></form></dialog>`;
const $ = s => root.querySelector(s), d = $('dialog'), f = $('form');
const sync = () => { const q = f.category.value === 'enquiry'; $('.more').hidden = !q; f.email.required = q; };
const open = type => { view(false); if (type) f.category.value = type; sync(); $('[role=status]').textContent = ''; d.showModal(); };
f.category.onchange = sync;
const key = 'hm-ref-' + c.project, dk = 'hm-draft-' + c.project, ta = f.description, count = node_('small');
function node_(t) { return document.createElement(t); }
ta.after(count);
const tally = () => { count.textContent = ta.value.length + ' of 5000 characters'; };
const keep = ['category', 'title', 'description'];
try { const s = JSON.parse(localStorage.getItem(dk) || '{}'); keep.forEach(k => { if (s[k]) f[k].value = s[k]; }); } catch {}
f.addEventListener('input', () => { tally(); try { localStorage.setItem(dk, JSON.stringify(Object.fromEntries(keep.map(k => [k, f[k].value])))); } catch {} });
tally();
const post = async body => {
  const res = await fetch(c.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, project: c.project }) });
  const j = await res.json(); if (!res.ok) throw new Error(j.error); return j;
};
const view = tracking => { $('.track').hidden = !tracking; f.hidden = tracking; $('.tab').textContent = tracking ? 'New report' : 'Track a report'; };
const node = (tag, text, cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });
const when = d => new Date(d).toLocaleString();
function actions(ref) {
  const copy = node('button', 'Copy reference', 'tab');
  copy.onclick = async () => { try { await navigator.clipboard.writeText(ref); copy.textContent = 'Copied'; } catch { copy.textContent = ref; } };
  if (c.project !== 'portfolio') return [copy];
  const talk = node('button', 'Chat about this', 'tab');
  talk.onclick = () => { d.close(); document.dispatchEvent(new CustomEvent('hm-chat', { detail: 'About report ' + ref + ': ' })); };
  return [copy, ' ', talk];
}
async function track(sent) {
  const box = $('.result'), ref = $('.ref').value.trim();
  if (!ref) return;
  box.textContent = 'Checking…';
  try {
    const r = await post({ action: 'track', ref });
    const at = s => s === 'new' ? r.created_at : [...r.history].reverse().find(h => h.status === s)?.at;
    const closed = r.status === 'closed';
    const steps = [['new', 'Delivered to Hazik’s inbox', 'Waiting to be read. Next, it gets reviewed.'],
      ['reviewing', 'Being reviewed', 'The problem or request is being checked. Next, work starts if a change is needed.'],
      ['in_progress', 'Being worked on', 'A change is being made. Next, it is marked completed.'],
      closed ? ['closed', 'Closed', 'No further work is planned. See any reply below.'] : ['completed', 'Completed', 'The work is done. See any reply below.']];
    const now = steps.findIndex(x => x[0] === r.status);
    const list = node('ol', '');
    steps.forEach(([s, label, next], i) => {
      const li = node('li', label, (i === 0 || at(s) ? 'done' : '') + (i === now ? ' done now' : ''));
      if (at(s)) li.append(node('span', when(at(s))));
      if (i === now) li.append(node('span', 'Current step. ' + next));
      list.append(li);
    });
    box.replaceChildren(...(sent ? [node('h3', 'Report submitted')] : []), node('p', r.ref + ': ' + r.title), list, ...actions(r.ref), node('h3', 'Replies from Hazik'),
      ...(r.replies.length ? r.replies.map(m => node('p', m.body + '\n' + when(m.created_at), 'msg')) : [node('p', 'No reply yet. Keep your reference and check back here.')]));
  } catch (err) { box.textContent = err.message || 'Could not check. Try again.'; }
}
$('.tab').onclick = () => { const t = $('.track').hidden; view(t); if (t) track(); };
$('.check').onclick = () => track();
try { $('.ref').value = localStorage.getItem(key) || ''; } catch {}
$('.open').onclick = () => open();
$('.x').onclick = () => d.close();
document.addEventListener('click', e => { const t = e.target.closest('[data-report]'); if (t) { e.preventDefault(); open(t.dataset.report); } });
f.onsubmit = async e => {
  e.preventDefault();
  const btn = f.querySelector('button'), out = $('[role=status]');
  btn.disabled = true; out.textContent = 'Sending…';
  try {
    const res = await fetch(c.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...Object.fromEntries(new FormData(f)), project: c.project, version: c.version || '', page: location.pathname + location.hash.split('?')[0] }) });
    const j = await res.json();
    if (!res.ok) throw new Error(j.error);
    f.reset(); sync(); tally(); try { localStorage.removeItem(dk); } catch {} out.textContent = ''; $('.ref').value = j.ref; try { localStorage.setItem(key, j.ref); } catch {} view(true); track(true);
  } catch (err) { out.textContent = err.message || 'Could not send. Check your connection.'; }
  btn.disabled = false;
};
})();
