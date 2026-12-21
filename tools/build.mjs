// Builds the whole site into dist/ from content/ (edited in the admin panel) and public/ (static files).
// Runs automatically on every deploy (see wrangler.jsonc). Locally: node tools/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from './vendor/marked.js';
import yaml from './vendor/js-yaml.js';
import crypto from 'node:crypto';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'dist');
const SITE_URL = 'https://elsadi.net';
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8'));
const S = read('site.json'), H = read('home.json'), BOOKS = read('books.json').items,
  COURSES = read('courses.json').tracks, AR = read('alarab.json');
const YEAR = new Date().getFullYear();
// Version stamps so browsers fetch the new CSS/JS after every change (assets are cached for 7 days)
const ver = (f) => crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, 'public', f))).digest('hex').slice(0, 8);
const V_CSS = ver('assets/style.css'), V_JS = ver('assets/app.js');
const YEARS = YEAR - (S.career_start_year || 1998);

const e = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const t = (o, k, lang) => o[`${k}_${lang}`] ?? o[`${k}_ar`] ?? '';
const drive = (u) => { const m = String(u || '').match(/\/d\/([^/]+)|[?&]id=([^&]+)/); return m ? `https://drive.google.com/uc?export=download&id=${m[1] || m[2]}` : u; };

// ---------- fixed interface words ----------
const L = {
  ar: { dir: 'rtl', other: 'EN', consult: 'اطلب استشارة', menu: [['#about', 'من أنا'], ['#articles', 'مقالات'], ['/blog/', 'المدونة'], ['#books', 'الكتب'], ['#courses', 'الدورات'], ['#contact', 'تواصل']],
    cta1: 'حمّل كتبي مجانًا', cta2: 'تصفّح الدورات', about: 'من أنا', career: 'المسيرة المهنية', photo: 'صورة محمد الصادي',
    art_h: 'مقالاتي في جريدة العرب', art_lead: 'تحليلات في الاقتصاد والأسواق والتقنية، تُنشر بانتظام في صفحة الرأي بجريدة العرب القطرية.', art_count: 'مقالًا منشورًا', art_src: 'جريدة العرب', art_all: 'كل مقالاتي على جريدة العرب', art_note: '',
    topics: { all: 'الكل', econ: 'اقتصاد وأسواق', tech: 'تقنية وذكاء اصطناعي' },
    books_h: 'مكتبتي', books_lead: 'كل الكتب مجانية: أدخل اسمك وبريدك وحمّل الكتاب فورًا.', get_book: 'تحميل مجاني (PDF)',
    book_tabs: { management: 'الإدارة والتسويق', faith: 'كتب دينية وثقافية', novels: 'روايات بوليسية' },
    courses_h: 'الدورات التدريبية', soon: 'قريبًا', avail: 'متاحة', fmt: 'PDF + فيديو', notify: 'أبلغني عند الإطلاق', open: 'ابدأ الدورة',
    nl_h: 'نشرة الخبير', nl_p: 'جديد الكتب والدورات والأدلة العملية، مباشرة إلى بريدك.', nl_ph: 'بريدك الإلكتروني', nl_btn: 'اشترك',
    ct_h: 'لنعمل معًا', ct_p: 'تدريب الفرق، والمحاضرات، والاستشارات في الاستراتيجية والتسويق والاتصال المؤسسي.', ct_mail: 'البريد', ct_wa: 'واتساب', ct_li: 'لينكدإن', ct_yt: 'يوتيوب', yt_name: 'قناة ميزان السوق',
    gate_p: 'أدخل اسمك وبريدك الإلكتروني للمتابعة.', g_name: 'الاسم', g_email: 'البريد الإلكتروني', g_consent: 'أوافق على استلام رسائل بريدية من محمد الصادي، ويمكنني إلغاء الاشتراك في أي وقت.', g_submit: 'متابعة', g_close: 'إغلاق',
    book_prefix: 'تحميل: ', course_prefix: 'دورة: ', privacy: 'سياسة الخصوصية', rights: 'جميع الحقوق محفوظة', wa: 'راسلني على واتساب', sig: 'توقيع محمد الصادي',
    blog: 'المدونة', blog_h: 'أدلة عملية تطبّقها في عملك من اليوم', blog_lead: 'شروحات معمّقة خطوة بخطوة في الإدارة والتسويق والاقتصاد والذكاء الاصطناعي، مع قوالب جاهزة للتحميل.',
    search: 'ابحث في المدونة…', latest: 'الأحدث', words: 'كلمة', mins: 'دقيقة قراءة', empty: 'لا توجد مقالات مطابقة.', no_posts: 'أول الأدلة قيد الكتابة، اشترك في النشرة ليصلك فور نشره.',
    home_blog_h: 'أحدث الأدلة من المدونة', home_blog_all: 'كل المقالات',
    toc: 'في هذا الدليل', summary: 'الخلاصة في نقاط', tip: 'نصيحة من الخبرة', share: 'شارك الدليل:', copy: 'نسخ الرابط', copied: 'تم النسخ',
    related: 'أدلة ذات صلة', dl_h: 'مرفق مع الدليل', dl_btn: 'حمّل مجانًا', author_bio: 'خبير تنفيذي ومدرب معتمد، بخبرة تتجاوز {years} عامًا في الإدارة العليا والتسويق والاتصال المؤسسي. يكتب أدلة عملية تساعدك على التطبيق الفوري.',
    home: 'الرئيسية', nl_blog_h: 'دليل جديد في بريدك', nl_blog_p: 'اشترك في نشرة الخبير، ويصلك كل دليل جديد مع قالبه فور نشره.', other_lang_post: 'Read in English' },
  en: { dir: 'ltr', other: 'عربي', consult: 'Book a consultation', menu: [['#about', 'About'], ['#articles', 'Articles'], ['/en/blog/', 'Blog'], ['#books', 'Books'], ['#courses', 'Courses'], ['#contact', 'Contact']],
    cta1: 'Download my books free', cta2: 'Browse courses', about: 'About me', career: 'Career', photo: 'Photo of Mohamed Elsadi',
    art_h: 'My columns in Al Arab', art_lead: "Analysis of the economy, markets and technology, published regularly on the opinion page of Qatar's Al Arab newspaper.", art_count: 'published articles', art_src: 'Al Arab', art_all: 'All my articles on Al Arab', art_note: 'Articles are in Arabic.',
    topics: { all: 'All', econ: 'Economy & Markets', tech: 'Technology & AI' },
    books_h: 'My library', books_lead: 'All books are free: enter your name and email and download instantly. Books are in Arabic.', get_book: 'Free download (PDF)',
    book_tabs: { management: 'Management & Marketing', faith: 'Faith & Culture', novels: 'Detective Novels' },
    courses_h: 'Training courses', soon: 'Coming soon', avail: 'Available', fmt: 'PDF + video', notify: 'Notify me at launch', open: 'Start the course',
    nl_h: "The Expert's Newsletter", nl_p: 'New books, courses and practical guides, straight to your inbox.', nl_ph: 'Your email', nl_btn: 'Subscribe',
    ct_h: "Let's work together", ct_p: 'Team training, talks and consulting in strategy, marketing and corporate communication.', ct_mail: 'Email', ct_wa: 'WhatsApp', ct_li: 'LinkedIn', ct_yt: 'YouTube', yt_name: 'Mizan Al-Sooq channel',
    gate_p: 'Enter your name and email to continue.', g_name: 'Name', g_email: 'Email', g_consent: 'I agree to receive emails from Mohamed Elsadi and can unsubscribe at any time.', g_submit: 'Continue', g_close: 'Close',
    book_prefix: 'Download: ', course_prefix: 'Course: ', privacy: 'Privacy policy', rights: 'All rights reserved', wa: 'Message me on WhatsApp', sig: "Mohamed Elsadi's signature",
    blog: 'Blog', blog_h: 'Practical guides you can apply at work today', blog_lead: 'In-depth, step-by-step guides on management, marketing, the economy and AI, with templates to download.',
    search: 'Search the blog…', latest: 'Latest', words: 'words', mins: 'min read', empty: 'No matching articles.', no_posts: 'The first guides are being written. Subscribe to get them as soon as they are out.',
    home_blog_h: 'Latest guides from the blog', home_blog_all: 'All articles',
    toc: 'In this guide', summary: 'Key takeaways', tip: 'Tip from experience', share: 'Share this guide:', copy: 'Copy link', copied: 'Copied',
    related: 'Related guides', dl_h: 'Included with this guide', dl_btn: 'Download free', author_bio: 'Executive and certified trainer with more than {years} years in senior management, marketing and corporate communication. He writes practical guides you can apply right away.',
    home: 'Home', nl_blog_h: 'A new guide in your inbox', nl_blog_p: "Subscribe to The Expert's Newsletter and get every new guide with its template as soon as it is published.", other_lang_post: 'اقرأ بالعربية' }
};
const CATS = {
  management: { ar: 'الإدارة والقيادة', en: 'Management & Leadership', c: '#1C1F55' },
  marketing: { ar: 'التسويق الرقمي', en: 'Digital Marketing', c: '#3F45B8' },
  economy: { ar: 'الاقتصاد والأسواق', en: 'Economy & Markets', c: '#0E5A8A' },
  ai: { ar: 'الذكاء الاصطناعي في الأعمال', en: 'AI in Business', c: '#4B2E83' },
  faith: { ar: 'ديني وثقافي', en: 'Faith & Culture', c: '#7A4E1D' }
};
const fmtDate = (d, lang) => new Date(d + 'T12:00:00Z').toLocaleDateString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' });
const base = (lang) => (lang === 'ar' ? '/' : '/en/');

// ---------- blog posts ----------
function loadPosts() {
  const dir = path.join(ROOT, 'content', 'blog');
  const posts = { ar: [], en: [] };
  if (!fs.existsSync(dir)) return posts;
  for (const f of fs.readdirSync(dir)) {
    const m = f.match(/^(.+)\.(ar|en)\.md$/);
    if (!m) continue;
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    const data = fm ? (yaml.load(fm[1]) || {}) : {};
    const body = fm ? fm[2] : raw;
    if (data.draft) continue;
    const slug = String(data.slug || m[1]).trim();
    const words = body.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/[#>*_`|\-\[\]()!]/g, ' ').split(/\s+/).filter(Boolean).length;
    const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date || '').slice(0, 10);
    posts[m[2]].push({ ...data, slug, lang: m[2], body, words, mins: Math.max(1, Math.round(words / 200)), date, category: CATS[data.category] ? data.category : 'management' });
  }
  for (const l of ['ar', 'en']) posts[l].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return posts;
}
const POSTS = loadPosts();
const cardImg = (p) => p.cover || (fs.existsSync(path.join(ROOT, 'public', `assets/img/og/${p.slug}-${p.lang}.jpg`)) ? `/assets/img/og/${p.slug}-${p.lang}.jpg` : '');
const postUrl = (p) => `${base(p.lang)}blog/${encodeURIComponent(p.slug)}/`;

function renderBody(md, lang) {
  let i = 0; const toc = [];
  const renderer = new marked.Renderer();
  renderer.heading = function ({ tokens, depth }) {
    const text = this.parser.parseInline(tokens);
    if (depth === 2) { i++; toc.push({ id: `s${i}`, text: text.replace(/<[^>]+>/g, '') }); return `<h2 id="s${i}">${text}</h2>\n`; }
    return `<h${depth}>${text}</h${depth}>\n`;
  };
  renderer.table = function (token) {
    const head = token.header.map((c) => `<th>${this.parser.parseInline(c.tokens)}</th>`).join('');
    const rows = token.rows.map((r) => '<tr>' + r.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join('') + '</tr>').join('');
    return `<div class="tbl"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
  };
  renderer.blockquote = function ({ tokens }) {
    const inner = this.parser.parse(tokens);
    const isTip = /^<p><strong>(نصيحة|Tip)/.test(inner.trim());
    return isTip ? `<aside class="tip">${inner}</aside>` : `<blockquote>${inner}</blockquote>`;
  };
  renderer.image = function ({ href, title, text }) {
    const img = `<img src="${e(href)}" alt="${e(text)}" loading="lazy" decoding="async">`;
    return title ? `<figure>${img}<figcaption>${e(title)}</figcaption></figure>` : img;
  };
  renderer.paragraph = function ({ tokens }) {
    const inner = this.parser.parseInline(tokens);
    return /^<figure>[\s\S]*<\/figure>$/.test(inner.trim()) ? inner + '\n' : `<p>${inner}</p>\n`;
  };
  renderer.link = function ({ href, title, tokens }) {
    const text = this.parser.parseInline(tokens);
    const ext = /^https?:\/\//.test(href) && !href.startsWith(SITE_URL);
    return `<a href="${e(href)}"${title ? ` title="${e(title)}"` : ''}${ext ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
  };
  const html = marked.parse(md, { renderer, gfm: true, breaks: false });
  return { html, toc };
}

// ---------- shared layout ----------
const WA_SVG = '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z"/></svg>';

function head({ lang, title, desc, path: p, alt, image, type = 'website', extra = '' }) {
  const l = L[lang];
  return `<!doctype html>
<html lang="${lang}" dir="${l.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(desc)}">
<link rel="canonical" href="${SITE_URL}${p}">
${alt ? `<link rel="alternate" hreflang="${lang}" href="${SITE_URL}${p}"><link rel="alternate" hreflang="${lang === 'ar' ? 'en' : 'ar'}" href="${SITE_URL}${alt}"><link rel="alternate" hreflang="x-default" href="${SITE_URL}${lang === 'ar' ? p : alt}">` : ''}
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<meta property="og:site_name" content="${e(t(S, 'name', lang))}">
<meta property="og:locale" content="${lang === 'ar' ? 'ar_AR' : 'en_US'}">${alt ? `<meta property="og:locale:alternate" content="${lang === 'ar' ? 'en_US' : 'ar_AR'}">` : ''}
<meta property="og:type" content="${type}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:url" content="${SITE_URL}${p}">
<meta property="og:image" content="${SITE_URL}${image || '/assets/img/og.jpg'}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${e(title)}"><meta name="twitter:description" content="${e(desc)}"><meta name="twitter:image" content="${SITE_URL}${image || '/assets/img/og.jpg'}">
<meta name="theme-color" content="#1C1F55">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="${e(t(S, 'name', lang))}" href="${base(lang)}blog/rss.xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@500;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/style.css?v=${V_CSS}">
${extra}
</head>
<body>
${header(lang, p, alt)}`;
}

function header(lang, p, alt) {
  const l = L[lang], home = base(lang), isHome = p === home;
  const items = l.menu.map(([h, label]) => {
    const href = h.startsWith('#') ? (isHome ? h : home + h) : h;
    const cur = !h.startsWith('#') && p.startsWith(h) ? ' aria-current="page"' : '';
    return `<a href="${href}"${cur}>${e(label)}</a>`;
  }).join('');
  return `<header class="top"><div class="wrap">
<a class="logo" href="${home}"><img src="/assets/img/logo-mark.svg" alt="" width="44" height="44"><span><strong>${e(t(S, 'name', lang))}</strong><small>${e(t(S, 'name', lang === 'ar' ? 'en' : 'ar'))}</small></span></a>
<nav class="menu" aria-label="${lang === 'ar' ? 'القائمة' : 'Main'}">${items}</nav>
<div class="acts"><a class="btn btn-ghost" href="${alt || (lang === 'ar' ? '/en/' : '/')}" lang="${lang === 'ar' ? 'en' : 'ar'}">${l.other}</a><a class="btn btn-dark" href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">${e(l.consult)}</a></div>
</div></header>
`;
}

function gate(lang) {
  const l = L[lang];
  return `<div class="gate" id="gate" hidden><div class="gbox" role="dialog" aria-modal="true" aria-labelledby="gate-title">
<h3 id="gate-title"></h3>
<form><p>${e(l.gate_p)}</p>
<label for="g-name">${e(l.g_name)}</label><input id="g-name" name="name" type="text" required autocomplete="name">
<label for="g-email">${e(l.g_email)}</label><input id="g-email" name="email" type="email" required autocomplete="email" dir="ltr">
<label class="consent"><input type="checkbox" required> <span>${e(l.g_consent)} <a href="${base(lang)}privacy.html">${e(l.privacy)}</a></span></label>
<button class="btn btn-primary" type="submit">${e(l.g_submit)}</button><p class="err" role="alert"></p></form>
<div class="result" role="status" hidden></div>
<button type="button" class="btn btn-ghost close">${e(l.g_close)}</button>
</div></div>`;
}

function foot(lang) {
  const l = L[lang];
  return `<footer><div class="wrap">
<span>© <span data-year>${YEAR}</span> ${e(t(S, 'name', lang))} · elsadi.net · ${e(l.rights)}</span>
<span><a href="${base(lang)}blog/">${e(l.blog)}</a> · <a href="${base(lang)}blog/rss.xml">RSS</a> · <a href="${base(lang)}privacy.html">${e(l.privacy)}</a></span>
</div></footer>
<a class="wa" href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener" aria-label="${e(l.wa)}">${WA_SVG}</a>
${gate(lang)}
<script src="/assets/app.js?v=${V_JS}" defer></script>
</body>
</html>
`;
}

const nlForm = (lang, id = 'nl') => `<form class="nl-form" data-nl><label class="sr" for="${id}-email">${e(L[lang].g_email)}</label><input id="${id}-email" name="email" type="email" required placeholder="${e(L[lang].nl_ph)}" dir="ltr"><button class="btn btn-dark" type="submit">${e(L[lang].nl_btn)}</button></form><p class="msg" role="status"></p>`;

function postCard(p) {
  const c = CATS[p.category], l = L[p.lang];
  const ci = cardImg(p); const cover = ci ? `<img src="${e(ci)}" alt="" loading="lazy">` : `<span>${e(p.cover_text || p.title)}</span>`;
  return `<a class="post" href="${postUrl(p)}" data-cat="${p.category}" data-q="${e((p.title + ' ' + (p.description || '')).toLowerCase())}">
<div class="post-cover" style="background:${c.c}">${cover}</div>
<div class="post-body"><span class="cat">${e(c[p.lang])}</span><h3>${e(p.title)}</h3><p>${e(p.description || '')}</p>
<div class="post-meta"><span>${p.words.toLocaleString('en-US')} ${l.words}</span><span>${p.mins} ${l.mins}</span></div></div></a>`;
}

// ---------- home ----------
function home(lang) {
  const l = L[lang], p = base(lang), other = lang === 'ar' ? 'en' : 'ar';
  const stats = (H.stats || []).map((s) => {
    let v = String(s.value);
    if (v === '{years}') v = `<span data-years data-count="${YEARS}">${YEARS}</span>`;
    else if (v === '{books}') v = `<span data-count="${BOOKS.length}">${BOOKS.length}</span>`;
    else v = e(v);
    return `<div class="stat"><b>${v}</b><span>${e(t(s, 'label', lang))}</span></div>`;
  }).join('');
  const about = String(t(H, 'about', lang)).split(/\n\s*\n/).map((x) => `<p>${e(x.trim())}</p>`).join('');
  const skills = (H.skills || []).map((s) => `<div>${e(s[lang])}</div>`).join('');
  const tips = (H.tips || []).map((x, i) => `<div class="tip-card"><span class="tip-n">${i + 1}</span><h3>${e(t(x, 'title', lang))}</h3><p>${e(t(x, 'text', lang))}</p></div>`).join('');
  const jobs = (H.jobs || []).map((j) => `<div class="job"><span class="yr">${e(t(j, 'years', lang))}</span><h3>${e(t(j, 'role', lang))}</h3><p class="org">${e(t(j, 'org', lang))}</p><p>${e(t(j, 'desc', lang))}</p></div>`).join('');
  const chips = (H.education || []).map((c) => `<span>${e(c[lang])}</span>`).join('');
  const arts = (AR.articles || []).map((a) => `<a class="art" data-topic="${a.topic}" href="${e(a.url)}" target="_blank" rel="noopener"><span class="art-tag">${e(l.topics[a.topic] || '')}</span><h3>${e(t(a, 'title', lang))}</h3>${lang === 'en' ? `<span class="art-orig" lang="ar" dir="rtl">${e(a.title_ar)}</span>` : ''}<span class="art-meta"><time datetime="${a.date}">${fmtDate(a.date, lang)}</time><span>${e(l.art_src)} ↗</span></span></a>`).join('');
  const filters = Object.entries(l.topics).map(([k, v]) => `<button type="button" data-topic="${k}" aria-pressed="${k === 'all'}">${e(v)}</button>`).join('');
  const tabs = Object.entries(l.book_tabs).filter(([k]) => BOOKS.some((b) => b.category === k)).map(([k, v]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="false">${e(v)}</button>`).join('');
  const books = BOOKS.map((b) => `<article class="book" data-cat="${b.category}"><div class="cover">${b.cover ? `<img src="${e(b.cover)}" alt="${e(t(b, 'title', lang))}" loading="lazy">` : ''}</div>
<div class="body"><h3>${e(t(b, 'title', lang))}</h3><p>${e(t(b, 'desc', lang))}</p>
<button type="button" class="btn btn-primary" data-gate data-type="book" data-item="${e(b.id)}" data-file="${e(drive(b.file))}" data-title="${e(l.book_prefix + t(b, 'title', lang))}">${e(l.get_book)}</button></div></article>`).join('\n');
  const tracks = COURSES.map((tr, n) => `<div class="track"><h3><span>${n + 1}</span>${e(t(tr, 'name', lang))}</h3><div class="cgrid">${(tr.courses || []).map((c) => {
    const ok = c.status === 'available';
    const btn = ok && (c.pdf || c.video)
      ? `<button type="button" class="btn btn-primary" data-gate data-type="course" data-item="${e(c.id)}" data-file="${e(c.video || drive(c.pdf))}" data-title="${e(l.course_prefix + t(c, 'title', lang))}">${e(l.open)}</button>`
      : `<button type="button" class="btn btn-line" data-gate data-type="course" data-item="${e(c.id)}" data-title="${e(l.course_prefix + t(c, 'title', lang))}">${e(l.notify)}</button>`;
    return `<article class="course"><div class="meta"><span class="soon">${e(ok ? l.avail : l.soon)}</span><span>${e(t(c, 'level', lang))}</span><span>${e(l.fmt)}</span></div><h4>${e(t(c, 'title', lang))}</h4><p>${e(t(c, 'audience', lang))}</p>${btn}</article>`;
  }).join('')}</div></div>`).join('');
  const total = COURSES.reduce((s, tr) => s + (tr.courses || []).length, 0);
  const courseLead = lang === 'ar' ? `${total} دورة في ${COURSES.length} مسارات، لكل دورة ملف PDF وفيديو مسجّل. سجّل الآن لتصلك الدورات فور إطلاقها.` : `${total} courses in ${COURSES.length} tracks, each with a PDF and recorded video. Join the list to get them as soon as they launch.`;
  const latest = POSTS[lang].slice(0, 3);
  const blogSec = latest.length ? `<section class="band" id="blog"><div class="wrap"><div class="head-row"><h2 class="sec-h">${e(l.home_blog_h)}</h2><a class="btn btn-ghost" href="${p}blog/">${e(l.home_blog_all)}</a></div><div class="posts">${latest.map(postCard).join('')}</div></div></section>` : '';
  const person = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: t(S, 'name', lang), alternateName: t(S, 'name', other), url: SITE_URL + p, image: SITE_URL + '/assets/img/mohamed-elsadi.webp', jobTitle: t(H, 'badge_title', lang), worksFor: { '@type': 'Organization', name: t(H, 'badge_org', lang) }, sameAs: [S.linkedin, S.youtube] });
  return head({ lang, title: t(S, 'seo_title', lang), desc: t(S, 'seo_description', lang), path: p, alt: base(other) }) + `<script type="application/ld+json">${person}</script>
<main>
<section class="band soft hero" id="top"><div class="wrap">
<div class="hero-text">
<div class="tags"><span class="tag">${e(t(H, 'tag', lang))}</span><a class="tag tag-press" href="#articles">${e(t(H, 'tag2', lang))}</a></div>
<h1>${e(t(S, 'name', lang))}</h1>
<p><span data-years>${YEARS}</span> ${e(t(H, 'hero', lang))}</p>
<div class="cta"><a class="btn btn-primary" href="#books">${e(l.cta1)}</a><a class="btn btn-ghost" href="#courses">${e(l.cta2)}</a></div>
<div class="stats">${stats}</div>
</div>
<div class="portrait"><img src="/assets/img/mohamed-elsadi.webp" alt="${e(l.photo)}" width="714" height="900" fetchpriority="high">
<div class="badge"><strong>${e(t(H, 'badge_title', lang))}</strong><span>${e(t(H, 'badge_org', lang))}</span></div></div>
</div></section>

<section class="band" id="about"><div class="wrap two"><div><h2>${e(l.about)}</h2>${about}</div><div class="skills">${skills}</div></div></section>

<section class="band soft" id="tips"><div class="wrap">
<h2 class="sec-h">${e(t(H, 'tips_title', lang))}</h2><p class="lead">${e(t(H, 'tips_lead', lang))}</p>
<div class="tips">${tips}</div>
<div class="sign"><img src="/assets/img/signature.webp" alt="${e(l.sig)}" width="520" height="358" loading="lazy"><span>${e(t(S, 'name', lang))}</span></div>
</div></section>
${blogSec}
<section class="band" id="articles"><div class="wrap">
<div class="art-head"><div><h2 class="sec-h">${e(l.art_h)}</h2><p class="lead">${e(l.art_lead)}${l.art_note ? ' ' + e(l.art_note) : ''}</p></div>
<div class="art-count"><b data-count="${AR.total}">${AR.total}</b><span>${e(l.art_count)}</span></div></div>
<div class="art-filters" role="group" aria-label="${e(l.art_h)}">${filters}</div>
<div class="arts">${arts}</div>
<div class="art-more"><a class="btn btn-ghost" href="${e(AR.writer_url)}" target="_blank" rel="noopener">${e(l.art_all)} ${lang === 'ar' ? '←' : '→'}</a></div>
</div></section>

<section class="band dark" id="experience"><div class="wrap"><h2 class="sec-h">${e(l.career)}</h2><div class="jobs">${jobs}</div><div class="chips">${chips}</div></div></section>

<section class="band" id="books"><div class="wrap">
<div class="head-row"><div><h2 class="sec-h">${e(l.books_h)}</h2><p class="lead">${e(l.books_lead)}</p></div><div class="tabs" role="tablist">${tabs}</div></div>
<div class="grid">${books}</div>
</div></section>

<section class="band soft" id="courses"><div class="wrap"><h2 class="sec-h">${e(l.courses_h)}</h2><p class="lead">${e(courseLead)}</p>${tracks}</div></section>

<section class="band" id="contact"><div class="wrap boxes">
<div class="nl"><h2>${e(l.nl_h)}</h2><p>${e(l.nl_p)}</p>${nlForm(lang, 'home')}</div>
<div class="ct"><h2>${e(l.ct_h)}</h2><p>${e(l.ct_p)}</p><ul>
<li>${e(l.ct_mail)}: <a href="mailto:${e(S.email)}" dir="ltr">${e(S.email)}</a></li>
<li>${e(l.ct_wa)}: <a href="https://wa.me/${e(S.whatsapp)}" target="_blank" rel="noopener" dir="ltr">+${e(S.whatsapp)}</a></li>
<li>${e(l.ct_li)}: <a href="${e(S.linkedin)}" target="_blank" rel="noopener">${e(S.name_en)}</a></li>
<li>${e(l.ct_yt)}: <a href="${e(S.youtube)}" target="_blank" rel="noopener">${e(l.yt_name)}</a></li>
</ul></div>
</div></section>
</main>
` + foot(lang);
}

// ---------- blog index ----------
function blogIndex(lang) {
  const l = L[lang], p = `${base(lang)}blog/`, posts = POSTS[lang];
  const cats = [['all', lang === 'ar' ? 'الكل' : 'All'], ...Object.entries(CATS).map(([k, v]) => [k, v[lang]])];
  const chips = cats.map(([k, v]) => `<button type="button" data-cat="${k}" aria-pressed="${k === 'all'}">${e(v)}</button>`).join('');
  const [first, ...rest] = posts;
  const featured = first ? `<a class="featured" href="${postUrl(first)}" data-cat="${first.category}" data-q="${e((first.title + ' ' + (first.description || '')).toLowerCase())}">
<div class="f-cover" style="background:${CATS[first.category].c}">${cardImg(first) ? `<img src="${e(cardImg(first))}" alt="">` : `<span>${e(first.cover_text || '')}</span>`}</div>
<div class="f-body"><div class="f-tags"><span class="cat">${e(CATS[first.category][lang])}</span><span class="new">${e(l.latest)}</span></div><h2>${e(first.title)}</h2><p>${e(first.description || '')}</p>
<div class="post-meta"><span>${fmtDate(first.date, lang)}</span><span>${first.words.toLocaleString('en-US')} ${l.words}</span><span>${first.mins} ${l.mins}</span></div></div></a>` : `<p class="lead">${e(l.no_posts)}</p>`;
  return head({ lang, title: `${l.blog} | ${t(S, 'name', lang)}`, desc: l.blog_lead, path: p, alt: `${base(lang === 'ar' ? 'en' : 'ar')}blog/` }) + `<main>
<section class="band soft blog-hero"><div class="wrap">
<span class="tag">${e(l.blog)}</span><h1>${e(l.blog_h)}</h1><p class="lead">${e(l.blog_lead)}</p>
<form class="search" role="search" onsubmit="return false"><label class="sr" for="q">${e(l.search)}</label><input id="q" type="search" placeholder="${e(l.search)}"></form>
</div></section>
<section class="band"><div class="wrap">
<div class="cat-filters" role="group">${chips}</div>
${featured}
<div class="posts">${rest.map(postCard).join('')}</div>
<p class="empty" hidden>${e(l.empty)}</p>
</div></section>
<section class="band nl-band"><div class="wrap boxes"><div class="nl"><h2>${e(l.nl_blog_h)}</h2><p>${e(l.nl_blog_p)}</p>${nlForm(lang, 'blog')}</div></div></section>
</main>
` + foot(lang);
}

// ---------- blog post ----------
function postPage(post) {
  const lang = post.lang, l = L[lang], c = CATS[post.category];
  const { html, toc } = renderBody(post.body, lang);
  const twin = POSTS[lang === 'ar' ? 'en' : 'ar'].find((x) => x.slug === post.slug);
  const url = SITE_URL + postUrl(post);
  const summary = Array.isArray(post.summary) && post.summary.length ? `<div class="summary"><strong>${e(l.summary)}</strong><ul>${post.summary.map((s) => `<li>${e(typeof s === 'object' ? s.point : s)}</li>`).join('')}</ul></div>` : '';
  const tocHtml = toc.length ? `<nav class="toc" aria-label="${e(l.toc)}"><strong>${e(l.toc)}</strong><ol>${toc.map((x) => `<li><a href="#${x.id}">${e(x.text)}</a></li>`).join('')}</ol></nav>` : '';
  const dl = post.download_url ? `<div class="dl"><strong>${e(post.download_title || l.dl_h)}</strong><p>${e(l.dl_h)}</p><button type="button" class="btn btn-light" data-gate data-type="book" data-item="blog-${e(post.slug)}" data-file="${e(drive(post.download_url))}" data-title="${e(post.download_title || l.dl_h)}">${e(l.dl_btn)}</button></div>` : '';
  const related = POSTS[lang].filter((x) => x.slug !== post.slug).sort((a, b) => (b.category === post.category) - (a.category === post.category)).slice(0, 3);
  const ICONS = {
    li: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm6.5 0h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.2c0-1.24-.02-2.84-1.73-2.84-1.73 0-2 1.35-2 2.75V21h-4V9.5Z"/></svg>',
    wa: WA_SVG.replace('width="28" height="28" ', ''),
    x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>'
  };
  const share = (n, h, i) => `<a href="${h}" target="_blank" rel="noopener">${ICONS[i]}<span>${n}</span></a>`;
  const ogFile = `/assets/img/og/${post.slug}-${lang}.jpg`;
  const ogImg = post.cover || (fs.existsSync(path.join(ROOT, 'public', ogFile)) ? ogFile : '/assets/img/og.jpg');
  const updated = post.updated ? (post.updated instanceof Date ? post.updated.toISOString().slice(0, 10) : String(post.updated).slice(0, 10)) : post.date;
  const person = { '@type': 'Person', '@id': SITE_URL + '/#person', name: t(S, 'name', lang), url: SITE_URL + base(lang), image: SITE_URL + '/assets/img/mohamed-elsadi.webp', jobTitle: t(H, 'badge_title', lang), sameAs: [S.linkedin, S.youtube] };
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'BlogPosting', headline: post.title, description: post.description, datePublished: post.date, dateModified: updated, inLanguage: lang, articleSection: c[lang], wordCount: post.words, timeRequired: `PT${post.mins}M`,
      author: person, publisher: { '@id': SITE_URL + '/#person' }, image: { '@type': 'ImageObject', url: SITE_URL + ogImg, width: 1200, height: 630 },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url }, url, isPartOf: { '@type': 'Blog', name: `${l.blog} | ${t(S, 'name', lang)}`, url: `${SITE_URL}${base(lang)}blog/` } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: l.home, item: SITE_URL + base(lang) },
      { '@type': 'ListItem', position: 2, name: l.blog, item: `${SITE_URL}${base(lang)}blog/` },
      { '@type': 'ListItem', position: 3, name: post.title, item: url } ] } ] });
  const artMeta = `<meta property="article:published_time" content="${post.date}"><meta property="article:modified_time" content="${updated}"><meta property="article:section" content="${e(c[lang])}"><meta property="article:author" content="${e(S.linkedin)}">`;
  return head({ lang, title: `${post.title} | ${t(S, 'name', lang)}`, desc: post.description || '', path: postUrl(post), alt: twin ? postUrl(twin) : `${base(lang === 'ar' ? 'en' : 'ar')}blog/`, image: ogImg, type: 'article', extra: artMeta }) + `<script type="application/ld+json">${ld}</script>
<main>
<section class="band soft post-hero"><div class="wrap narrow">
<p class="crumbs"><a href="${base(lang)}">${e(l.home)}</a> ‹ <a href="${base(lang)}blog/">${e(l.blog)}</a> ‹ ${e(c[lang])}</p>
<h1>${e(post.title)}</h1>
${post.description ? `<p class="lead">${e(post.description)}</p>` : ''}
<div class="byline"><img src="/assets/img/mohamed-elsadi.webp" alt="" width="44" height="44"><strong>${e(t(S, 'name', lang))}</strong><time datetime="${post.date}">${fmtDate(post.date, lang)}</time><span>${post.words.toLocaleString('en-US')} ${l.words}</span><span>${post.mins} ${l.mins}</span>${twin ? `<a href="${postUrl(twin)}" lang="${twin.lang}">${e(l.other_lang_post)}</a>` : ''}</div>
</div></section>
<section class="band"><div class="wrap narrow post-layout">
<aside class="post-side">${tocHtml}${dl}</aside>
<article class="prose">
${post.cover ? `<img class="post-img" src="${e(post.cover)}" alt="">` : ''}
${summary}
${html}
<div class="share"><strong>${e(l.share)}</strong>${share(lang === 'ar' ? 'لينكدإن' : 'LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, 'li')}${share(lang === 'ar' ? 'واتساب' : 'WhatsApp', `https://wa.me/?text=${encodeURIComponent(post.title + ' ' + url)}`, 'wa')}${share('X', `https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}`, 'x')}<button type="button" class="copy-link" data-done="${e(l.copied)}">${ICONS.link}<span>${e(l.copy)}</span></button></div>
<div class="author"><img src="/assets/img/mohamed-elsadi.webp" alt="" width="88" height="88"><div><strong>${e(t(S, 'name', lang))}</strong><p>${e(l.author_bio.replace('{years}', YEARS))}</p></div></div>
</article>
</div></section>
${related.length ? `<section class="band soft"><div class="wrap"><h2 class="sec-h">${e(l.related)}</h2><div class="posts">${related.map(postCard).join('')}</div></div></section>` : ''}
<section class="band nl-band"><div class="wrap boxes"><div class="nl"><h2>${e(l.nl_blog_h)}</h2><p>${e(l.nl_blog_p)}</p>${nlForm(lang, 'post')}</div></div></section>
</main>
` + foot(lang);
}

// ---------- privacy ----------
const PRIVACY = {
  ar: ['سياسة الخصوصية', [['ما البيانات التي نجمعها؟', 'عند تحميل كتاب أو قالب، أو التسجيل في دورة، أو الاشتراك في النشرة، نجمع اسمك وبريدك الإلكتروني، واسم ما طلبته.'], ['كيف نستخدمها؟', 'نستخدم بريدك لإرسال ما طلبته، ولإبلاغك بالكتب والدورات والأدلة الجديدة. لا نبيع بياناتك ولا نشاركها مع أي طرف لأغراض تسويقية.'], ['أين تُحفظ؟', 'تُحفظ البيانات لدى خدمة البريد Sender.net التي نستخدمها لإدارة الاشتراكات وإرسال الرسائل.'], ['إلغاء الاشتراك وحذف البيانات', `كل رسالة تحتوي على رابط لإلغاء الاشتراك. ولحذف بياناتك نهائيًا راسلنا على ${S.email}.`], ['ملفات تعريف الارتباط', 'لا يستخدم الموقع ملفات تتبع إعلانية. نحفظ اسمك وبريدك في متصفحك فقط حتى لا تكتبهما مرة أخرى.']]],
  en: ['Privacy policy', [['What we collect', 'When you download a book or template, join a course list or subscribe to the newsletter, we collect your name, your email address and the item you requested.'], ['How we use it', 'We use your email to send what you asked for and to tell you about new books, courses and guides. We never sell your data or share it for marketing.'], ['Where it is stored', 'Your data is stored with Sender.net, the email service we use to manage subscriptions and send emails.'], ['Unsubscribing and deletion', `Every email has an unsubscribe link. To delete your data completely, write to ${S.email}.`], ['Cookies', 'The site uses no advertising trackers. Your name and email are saved only in your own browser so you do not have to type them again.']]]
};
function privacy(lang) {
  const [h, secs] = PRIVACY[lang];
  const p = `${base(lang)}privacy.html`;
  return head({ lang, title: `${h} | ${t(S, 'name', lang)}`, desc: h, path: p, alt: `${base(lang === 'ar' ? 'en' : 'ar')}privacy.html` }) + `<main class="band"><div class="legal"><h1>${e(h)}</h1>${secs.map(([a, b]) => `<h2>${e(a)}</h2><p>${e(b)}</p>`).join('')}</div></main>\n` + foot(lang);
}

// ---------- feeds ----------
function rss(lang) {
  const items = POSTS[lang].slice(0, 30).map((p) => `<item><title>${e(p.title)}</title><link>${SITE_URL}${postUrl(p)}</link><guid>${SITE_URL}${postUrl(p)}</guid><pubDate>${new Date(p.date + 'T08:00:00Z').toUTCString()}</pubDate><description>${e(p.description || '')}</description></item>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${e(L[lang].blog + ' | ' + t(S, 'name', lang))}</title><link>${SITE_URL}${base(lang)}blog/</link><description>${e(L[lang].blog_lead)}</description><language>${lang}</language>${items}</channel></rss>`;
}
function sitemap() {
  const today = new Date().toISOString().slice(0, 10);
  const pairs = [['/', '/en/', today], ['/blog/', '/en/blog/', (POSTS.ar[0] || {}).date || today], ['/privacy.html', '/en/privacy.html', null]];
  const slugs = new Set([...POSTS.ar, ...POSTS.en].map((p) => p.slug));
  for (const sl of slugs) {
    const a = POSTS.ar.find((p) => p.slug === sl), en = POSTS.en.find((p) => p.slug === sl);
    const lm = (x) => x && (x.updated ? String(x.updated instanceof Date ? x.updated.toISOString() : x.updated).slice(0, 10) : x.date);
    pairs.push([a ? postUrl(a) : null, en ? postUrl(en) : null, lm(a) || lm(en)]);
  }
  const out = [];
  for (const [ar, en, lm] of pairs) {
    const alts = ar && en ? `<xhtml:link rel="alternate" hreflang="ar" href="${SITE_URL}${ar}"/><xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}${en}"/><xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}${ar}"/>` : '';
    for (const u of [ar, en]) if (u) out.push(`<url><loc>${SITE_URL}${u}</loc>${lm ? `<lastmod>${lm}</lastmod>` : ''}${alts}</url>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${out.join('\n')}\n</urlset>\n`;
}

// ---------- write ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, 'public'), OUT, { recursive: true });
const write = (rel, s) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
for (const lang of ['ar', 'en']) {
  const b = lang === 'ar' ? '' : 'en/';
  write(`${b}index.html`, home(lang));
  write(`${b}privacy.html`, privacy(lang));
  write(`${b}blog/index.html`, blogIndex(lang));
  write(`${b}blog/rss.xml`, rss(lang));
  for (const p of POSTS[lang]) write(`${b}blog/${p.slug}/index.html`, postPage(p));
}
write('sitemap.xml', sitemap());
console.log(`built: ${POSTS.ar.length} Arabic and ${POSTS.en.length} English posts, ${BOOKS.length} books, ${AR.articles.length} Al Arab articles`);
