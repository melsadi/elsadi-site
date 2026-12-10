// Cloudflare Pages Function: POST /api/subscribe
// Adds the visitor to Sender.net and puts them in the right group.
// Settings (Cloudflare Pages > Settings > Variables and Secrets):
//   SENDER_TOKEN            Sender API token (Secret)
//   SENDER_GROUP_BOOKS      Group ID for book downloads
//   SENDER_GROUP_COURSES    Group ID for course waitlist
//   SENDER_GROUP_NEWSLETTER Group ID for the newsletter

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export async function onRequestPost({ request, env }) {
  let data;
  try { data = await request.json(); } catch { return json({ ok: false, error: 'bad_json' }, 400); }

  const email = String(data.email || '').trim().toLowerCase();
  const name = String(data.name || '').trim().slice(0, 80);
  const type = ['book', 'course', 'newsletter'].includes(data.type) ? data.type : 'newsletter';
  const item = String(data.item || '').slice(0, 80);
  const lang = data.lang === 'en' ? 'en' : 'ar';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: 'bad_email' }, 400);

  // Not configured yet: let the visitor continue, nothing is stored.
  if (!env.SENDER_TOKEN) return json({ ok: true, stored: false });

  const group = {
    book: env.SENDER_GROUP_BOOKS,
    course: env.SENDER_GROUP_COURSES,
    newsletter: env.SENDER_GROUP_NEWSLETTER
  }[type];

  const body = {
    email,
    groups: group ? [group] : [],
    fields: { '{$last_item}': item, '{$language}': lang },
    trigger_automation: true
  };
  if (name) body.firstname = name;

  try {
    const r = await fetch('https://api.sender.net/v2/subscribers', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.SENDER_TOKEN}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(body)
    });
    // An existing subscriber may come back as an error; the visitor still gets the file.
    return json({ ok: true, stored: r.ok });
  } catch {
    return json({ ok: true, stored: false });
  }
}

export const onRequest = () => json({ ok: false, error: 'method_not_allowed' }, 405);
