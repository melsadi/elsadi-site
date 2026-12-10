# elsadi.net

Personal website of Mohamed Elsadi (Arabic + English), hosted on Cloudflare Pages.

## Structure
- `public/` the website (Cloudflare Pages build output directory)
- `functions/api/subscribe.js` sends form sign-ups to Sender.net
- `tools/build.py` generates the HTML pages from the content inside it

## Edit content
Change the text, books or courses in `tools/build.py`, then run `python3 tools/build.py`.

## Cloudflare Pages settings
- Framework preset: None
- Build command: (empty)
- Build output directory: `public`
- Environment variables: `SENDER_TOKEN` (secret), `SENDER_GROUP_BOOKS`, `SENDER_GROUP_COURSES`, `SENDER_GROUP_NEWSLETTER`

## Hosting note
The site runs as a Cloudflare Worker with static assets (`wrangler.jsonc`):
`src/worker.js` handles `/api/subscribe`, everything else is served from `public/`.
Set the Sender variables under Worker > Settings > Variables and Secrets.
