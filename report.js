(() => {
const c = document.currentScript.dataset;
const host = document.body.appendChild(document.createElement('div'));
const root = host.attachShadow({ mode: 'open' });
const field = (n, label, extra = '') => `<label>${label}<input name="${n}" ${extra}></label>`;
root.innerHTML = `<style>
*{box-sizing:border-box;font:14px/1.5 system-ui,sans-serif}
.open{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483000}
button{padding:10px 18px;border-radius:8px;border:0;background:#1f4fbf;color:#fff;cursor:pointer}
dialog{width:min(440px,calc(100% - 24px));border:1px solid #8886;border-radius:14px;padding:22px;background:Canvas;color:CanvasText;color-scheme:light dark}
label{display:block;margin:10px 0}input,textarea,select{width:100%;margin-top:4px;padding:9px;border:1px solid #8888;border-radius:8px;background:Field;color:FieldText;font-size:16px}
.x{background:none;color:inherit;float:right}.hp{position:absolute;left:-9999px}
</style><button class="open">Report or request</button>
<dialog aria-label="Send a report"><button class="x" type="button">Close</button><h2>Send a report</h2><form>
<label>Type<select name="category"><option value="bug">Bug</option><option value="feedback">Feedback</option><option value="feature">Feature request</option><option value="change">Change request</option><option value="usability">Usability problem</option><option value="enquiry">Project enquiry</option><option value="other">Other</option></select></label>
${field('title', 'Title', 'required minlength="3" maxlength="150"')}
<label>Details<textarea name="description" rows="5" required minlength="10" maxlength="5000"></textarea></label>
${field('name', 'Name (optional)', 'maxlength="100"')}${field('email', 'Email (optional, for a reply)', 'type="email"')}
<div class="more">${field('organisation', 'Organisation (optional)')}${field('budget', 'Budget (optional)')}${field('timeline', 'Timeline (optional)')}</div>
<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<button>Send report</button><p role="status"></p></form></dialog>`;
const $ = s => root.querySelector(s), d = $('dialog'), f = $('form');
const sync = () => { const q = f.category.value === 'enquiry'; $('.more').hidden = !q; f.email.required = q; };
const open = type => { if (type) f.category.value = type; sync(); $('[role=status]').textContent = ''; d.showModal(); };
f.category.onchange = sync;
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
    f.reset(); sync(); out.textContent = 'Sent. Your reference is ' + j.ref;
  } catch (err) { out.textContent = err.message || 'Could not send. Check your connection.'; }
  btn.disabled = false;
};
})();
