// Cloudflare Worker: serves the site from /public and handles POST /api/subscribe.
// Settings (Worker > Settings > Variables and Secrets):
//   SENDER_TOKEN (Secret), SENDER_GROUP_MARKETING, SENDER_GROUP_ISLAMIC,
//   SENDER_GROUP_TRAINING, SENDER_GROUP_NEWSLETTER, optional SENDER_GROUP_NOVELS

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

async function subscribe(request, env) {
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

  // Which Sender group: by book category, courses, or newsletter
  const ISLAMIC = ['idh-qamu', 'iftiqar', 'al-midmar'];
  const NOVELS = ['password'];
  let group;
  if (type === 'course') group = env.SENDER_GROUP_TRAINING;
  else if (type === 'newsletter') group = env.SENDER_GROUP_NEWSLETTER;
  else if (ISLAMIC.includes(item)) group = env.SENDER_GROUP_ISLAMIC;
  else if (NOVELS.includes(item)) group = env.SENDER_GROUP_NOVELS || env.SENDER_GROUP_NEWSLETTER;
  else group = env.SENDER_GROUP_MARKETING;

  const body = {
    email,
    groups: group ? [group] : [],
    fields: { '{$last_item}': item, '{$language}': lang },
    trigger_automation: true
  };
  if (name) body.firstname = name;

  const api = (path, payload) => fetch(`https://api.sender.net/v2/${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.SENDER_TOKEN}`,
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify(payload)
  });

  let stored = false;
  try {
    // 1) Create the subscriber (fails harmlessly if they already exist)
    const r = await api('subscribers', body);
    stored = r.ok;
    // 2) Always add them to the group, so returning visitors join new groups too
    if (group) {
      const g = await api(`subscribers/groups/${group}`, { subscribers: [email], trigger_automation: true });
      stored = stored || g.ok;
    }
  } catch {}
  // The visitor always gets the file, whatever Sender answers.
  return json({ ok: true, stored });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/subscribe') {
      if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);
      return subscribe(request, env);
    }
    return env.ASSETS.fetch(request);
  }
};
