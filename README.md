# elsadi.net

Personal website of Mohamed Elsadi (Arabic + English), hosted as a Cloudflare Worker with static assets.

## How it works
- `content/` holds all the text: `site.json`, `home.json`, `books.json`, `courses.json`, `alarab.json`, and blog posts in `content/blog/<slug>.ar.md` / `<slug>.en.md`.
- `public/` holds static files (styles, scripts, images, `admin/`, `uploads/`).
- `tools/build.mjs` builds the full site into `dist/` (pages, blog, RSS, sitemap). Cloudflare runs it on every deploy (`build.command` in `wrangler.jsonc`).
- `src/worker.js` handles `/api/subscribe` (Sender.net). `SENDER_TOKEN` stays a Secret in the Cloudflare dashboard.

## Editing
Open https://elsadi.net/admin/ and sign in with a GitHub token. Each save commits to `main`, and Cloudflare publishes the change in about a minute.

## Local build
`node tools/build.mjs` then open `dist/index.html` through any static server.
