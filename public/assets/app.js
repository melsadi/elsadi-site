(() => {
  document.documentElement.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ar = document.documentElement.lang === 'ar';
  const T = ar ? {
    sending: 'جارٍ الإرسال…', fail: 'تعذّر الإرسال، حاول مرة أخرى.',
    doneBook: 'تم! يمكنك التحميل الآن.',
    doneCourse: 'تم تسجيلك! سنرسل لك رسالة فور إطلاق الدورة.',
    download: 'افتح الملف', thanks: 'شكرًا لك، تم الاشتراك في النشرة.'
  } : {
    sending: 'Sending…', fail: 'Could not send. Please try again.',
    doneBook: 'Done! You can download it now.',
    doneCourse: 'You are on the list! We will email you as soon as the course launches.',
    download: 'Open the file', thanks: 'Thank you, you are subscribed.'
  };

  // Years of experience since 1998, always current
  const years = new Date().getFullYear() - 1998;
  document.querySelectorAll('[data-years]').forEach(el => { el.textContent = years; el.dataset.count = years; });

  // Count-up numbers when the stats come into view
  const countUp = (el) => {
    const end = +el.dataset.count;
    if (reduce || !end) { el.textContent = end; return; }
    const t0 = performance.now(), dur = 1400;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // Reveal on scroll
  const revealSel = '.sec-h, .art-count, .art, .two>div, .skills>div, .job, .chips, .tip-card, .book, .track, .nl, .ct, .stat, .post';
  document.querySelectorAll(revealSel).forEach(el => el.classList.add('rv'));
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains('rv'));
      el.style.transitionDelay = Math.min(sibs.indexOf(el), 5) * 90 + 'ms';
      el.classList.add('in');
      setTimeout(() => { el.style.transitionDelay = ''; }, 1500);
      el.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(el);
    });
  }, { threshold: 0.12 }) : null;
  document.querySelectorAll('.rv, .sign').forEach(el => io ? io.observe(el) : el.classList.add('in'));
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

  // Book tabs
  const tabs = [...document.querySelectorAll('.tabs [role=tab]')];
  const showTab = (id) => {
    tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.tab === id)));
    document.querySelectorAll('.book').forEach(b => { b.hidden = b.dataset.cat !== id; });
  };
  tabs.forEach(t => t.addEventListener('click', () => showTab(t.dataset.tab)));
  if (tabs.length) showTab(tabs[0].dataset.tab);

  // Article topic filter
  const fbtns = [...document.querySelectorAll('.art-filters button')];
  fbtns.forEach(b => b.addEventListener('click', () => {
    fbtns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelectorAll('.art').forEach(a => {
      a.hidden = b.dataset.topic !== 'all' && a.dataset.topic !== b.dataset.topic;
      if (!a.hidden) a.classList.add('in');
    });
  }));

  // Saved visitor (so they don't type their email every time)
  const store = {
    get() { try { return JSON.parse(localStorage.getItem('elsadi_visitor') || 'null'); } catch { return null; } },
    set(v) { try { localStorage.setItem('elsadi_visitor', JSON.stringify(v)); } catch {} }
  };

  async function subscribe(data) {
    const r = await fetch('/api/subscribe', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
    });
    if (!r.ok) throw new Error('failed');
    return r.json();
  }

  // Email gate
  const gate = document.getElementById('gate');
  if (gate) {
    const form = gate.querySelector('form');
    const title = gate.querySelector('#gate-title');
    const result = gate.querySelector('.result');
    const err = gate.querySelector('.err');
    let current = null, lastFocus = null;

    const open = (btn) => {
      current = { type: btn.dataset.type, item: btn.dataset.item, file: btn.dataset.file || '' };
      lastFocus = btn;
      title.textContent = btn.dataset.title;
      result.hidden = true; result.innerHTML = ''; form.hidden = false; err.textContent = '';
      const v = store.get();
      if (v) { form.name.value = v.name || ''; form.email.value = v.email || ''; }
      gate.hidden = false;
      form.name.focus();
    };
    const close = () => { gate.hidden = true; if (lastFocus) lastFocus.focus(); };

    document.querySelectorAll('[data-gate]').forEach(b => b.addEventListener('click', () => open(b)));
    gate.querySelector('.close').addEventListener('click', close);
    gate.addEventListener('click', e => { if (e.target === gate) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !gate.hidden) close(); });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('[type=submit]');
      const label = btn.textContent;
      btn.disabled = true; btn.textContent = T.sending; err.textContent = '';
      const data = { name: form.name.value.trim(), email: form.email.value.trim(), type: current.type, item: current.item, lang: document.documentElement.lang };
      try {
        // A book download never gets blocked if the email service is down.
        try { await subscribe(data); } catch (er) { if (current.type !== 'book') throw er; }
        store.set({ name: data.name, email: data.email });
        form.hidden = true; result.hidden = false;
        const p = document.createElement('p');
        p.textContent = current.file ? T.doneBook : T.doneCourse;
        result.appendChild(p);
        if (current.file) {
          const a = document.createElement('a');
          a.className = 'btn btn-primary'; a.href = current.file; a.target = '_blank'; a.rel = 'noopener';
          a.textContent = T.download;
          result.appendChild(a);
        }
      } catch {
        err.textContent = T.fail;
      } finally {
        btn.disabled = false; btn.textContent = label;
      }
    });
  }

  // Newsletter forms
  document.querySelectorAll('form[data-nl]').forEach(nl => nl.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = nl.nextElementSibling;
    try {
      await subscribe({ email: nl.email.value.trim(), type: 'newsletter', item: 'newsletter', lang: document.documentElement.lang });
      msg.textContent = T.thanks; nl.reset();
    } catch { msg.textContent = T.fail; }
  }));

  // Blog: category filter + search
  const cbtns = [...document.querySelectorAll('.cat-filters button')];
  const q = document.getElementById('q');
  const applyBlog = () => {
    const cat = (cbtns.find(b => b.getAttribute('aria-pressed') === 'true') || {}).dataset?.cat || 'all';
    const term = (q && q.value || '').trim().toLowerCase();
    let shown = 0;
    document.querySelectorAll('.featured, .posts .post').forEach(el => {
      const ok = (cat === 'all' || el.dataset.cat === cat) && (!term || (el.dataset.q || '').includes(term));
      el.hidden = !ok; if (ok) { shown++; el.classList.add('in'); }
    });
    const em = document.querySelector('.empty'); if (em) em.hidden = shown > 0;
  };
  cbtns.forEach(b => b.addEventListener('click', () => { cbtns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); applyBlog(); }));
  if (q) q.addEventListener('input', applyBlog);

  // Copy link
  document.querySelectorAll('.copy-link').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href); const sp = b.querySelector('span') || b; const t = sp.textContent; sp.textContent = b.dataset.done; setTimeout(() => { sp.textContent = t; }, 1600); } catch {}
  }));
})();
