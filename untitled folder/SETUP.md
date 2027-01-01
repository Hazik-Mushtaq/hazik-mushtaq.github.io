# Setup
1. Create a Supabase project. Run `schema.sql` in the SQL editor.
2. Authentication: turn off new sign-ups, add your user, then run:
   `insert into owners select id from auth.users where email='YOUR_EMAIL';`
3. Put `index.ts` in `supabase/functions/submit/`, then:
   `supabase secrets set IP_SALT=<long random text>`
   `supabase functions deploy submit --no-verify-jwt`
   (`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided to the function. Never put the service key in a page.)
4. In `admin.html`, set your project URL and anon (public) key.
5. Upload `admin.html` and `report.js` to your portfolio repository.

## Chat
1. Run `chat.sql` once in the Supabase SQL editor.
2. Replace `YOUR_ANON_KEY` in `index.html` and `admin.html` with the anon (public) key.
3. Upload `chat.js`, `admin-chat.js` and the updated files.
4. Test: send a message from a private window, reply in the inbox, check it arrives.

## Connect a site
Register it (origin only: no path or trailing slash):
`insert into projects(id,name,origins) values('thrift','Thrift Store','{https://your-site.pages.dev}');`

Add before `</body>`:
`<script src="https://hazik-mushtaq.github.io/report.js" data-project="thrift" data-endpoint="https://YOUR_REF.supabase.co/functions/v1/submit" data-version="1.0"></script>`

On the portfolio use `data-project="portfolio"`. Any element with `data-report="enquiry"` (or `bug`, `change`) opens the form.

## Test before relying on it
- Send a report; check the reference appears in the inbox.
- Change its status and add a note.
- Send 6 quickly: the 6th should be refused.
- Signed in as a non-owner, the inbox must be empty.

## Limits
Project IDs are public, and a script can fake the origin check. Rate limits and the honeypot reduce spam but do not stop a determined sender; add Cloudflare Turnstile if needed.
