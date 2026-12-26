(function () {
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const out = (text, href) => el('a', { href, target: '_blank', rel: 'noopener', textContent: text });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RES = window.CT_RESOURCES, KB = window.CT_ANSWERS;
  const TOPICS = ['Network', 'Linux', 'Threats', 'Cloud', 'AI'];
  const find = name => RES.find(r => r.n === name);

  /* ---------- topics ---------- */
  document.querySelectorAll('.topic').forEach(sec => {
    const box = sec.firstElementChild, name = sec.dataset.topic;
    const list = el('ul');
    sec.dataset.start.split('|').map(find).filter(Boolean).forEach(r => {
      const a = out('', r.u); a.append(el('b', { textContent: r.n })); if (r.d) a.append(el('span', { textContent: r.d }));
      list.append(el('li', {}, a));
    });
    const n = RES.filter(r => r.t.includes(name)).length;
    const see = el('a', { href: '#library', className: 'btn', textContent: `See all ${n} links` });
    see.addEventListener('click', () => { state.topic = name; state.kind = ''; state.q = $('q').value = ''; render(); });
    const page = el('a', { href: sec.dataset.page, textContent: `Open the ${name} page` });
    box.append(el('h3', { textContent: 'Start with' }), list, el('div', { className: 'go' }, see, page));
  });

  // Topic titles stretch from narrow to wide as they reach the middle of the screen
  const titles = [...document.querySelectorAll('.topic h2')];
  let queued = false;
  function stretch() {
    queued = false;
    const phone = innerWidth < 860;
    for (const h of titles) {
      const r = h.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) continue;
      const d = Math.min(1, Math.abs((r.top + r.height / 2) / innerHeight - (phone ? .55 : .36)) / .55);
      const max = h.textContent.length > 6 ? 78 : h.textContent.length > 2 ? 104 : 150;
      h.style.setProperty('--w-axis', (max - (max - 50) * d * d).toFixed(1) + '%');
    }
  }
  if (!still) addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(stretch); } }, { passive: true });
  stretch();

  /* ---------- library ---------- */
  const PAGE = 12, KINDS = ['Courses and video', 'Guides', 'Tools', 'Practice', 'Certifications'];
  const state = { topic: '', kind: '', q: '', all: false };
  const hit = (r, q) => q.toLowerCase().split(/\s+/).every(w => (r.n + ' ' + r.d + ' ' + r.t.join(' ') + ' ' + r.k).toLowerCase().includes(w));
  function chips(box, names, key) {
    [''].concat(names).forEach(v => {
      const b = el('button', { type: 'button', textContent: v || (key === 'topic' ? 'All topics' : 'All types') });
      b.dataset.v = v;
      b.addEventListener('click', () => { state[key] = v; state.all = false; render(); });
      box.append(b);
    });
  }
  chips($('topicChips'), TOPICS, 'topic'); chips($('kindChips'), KINDS, 'kind');
  function render() {
    const list = RES.filter(r => (!state.topic || r.t.includes(state.topic)) && (!state.kind || r.k === state.kind) && hit(r, state.q.trim()));
    for (const [id, key] of [['topicChips', 'topic'], ['kindChips', 'kind']])
      for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset.v === state[key]);
    const shown = state.all ? list : list.slice(0, PAGE);
    $('count').textContent = list.length === 1 ? '1 resource' : `${list.length} resources`;
    $('rows').replaceChildren(...shown.map((r, i) => {
      const a = out('', r.u);
      a.append(el('b', { textContent: r.n }), el('span', { textContent: r.d }), el('span', { textContent: r.t.join(', ') }), el('span', { textContent: r.k }));
      const li = el('li', {}, a); li.style.setProperty('--i', Math.min(i, 20)); return li;
    }));
    if (!list.length) $('rows').append(el('li', { className: 'none', textContent: 'Nothing matches. Try a shorter word, or choose All topics.' }));
    $('more').hidden = list.length <= PAGE;
    $('more').textContent = state.all ? 'Show fewer' : `Show all ${list.length}`;
  }
  $('q').addEventListener('input', e => { state.q = e.target.value; state.all = false; render(); });
  $('more').addEventListener('click', () => { state.all = !state.all; render(); if (!state.all) $('count').scrollIntoView({ block: 'center' }); });
  render();

  /* ---------- books ---------- */
  [
    ['Blue Team Handbook', 'Incident Response Edition, Don Murdoch', 'blue-team-handbook', '#0d0052', 'https://www.amazon.com/Blue-Team-Handbook-Response-Edition/dp/1500734756'],
    ['Practical Malware Analysis', 'Michael Sikorski and Andrew Honig', 'practical-malware-analysis', '#a01018', 'https://www.amazon.com/Practical-Malware-Analysis-Hands-Dissecting/dp/1593272901'],
    ['Hacks, Leaks, and Revelations', 'Micah Lee', 'hacks-leaks-revelations', '#555555', 'https://www.amazon.co.uk/dp/1718503121'],
    ['Black Hat Python, 2nd Edition', 'Justin Seitz and Tim Arnold', 'black-hat-python', '#2f7d32', 'https://www.amazon.co.uk/dp/1718501129'],
    ['Hacking: The Art of Exploitation, 2nd Edition', 'Jon Erickson', 'art-of-exploitation', '#8a4a1c', 'https://www.amazon.co.uk/dp/1593271441'],
    ['The Practice of Network Security Monitoring', 'Richard Bejtlich', 'network-security-monitoring', '#b9ab5a', 'https://www.amazon.co.uk/dp/1593275099']
  ].forEach(([title, by, img, colour, url]) => {
    const book = el('span', { className: 'book' }, el('img', { src: `./img/books/${img}.jpg`, alt: '', loading: 'lazy' }));
    book.style.setProperty('--c', colour);
    const a = out('', url);
    a.append(book, el('span', { className: 'ledge' }), el('b', { textContent: title }), el('span', { className: 'by', textContent: by }));
    $('shelf').append(el('li', {}, a));
  });

  /* ---------- Notion template: bring a picture to the front ---------- */
  const deck = $('deck'), cards = [...deck.children];
  function front(card, move) {
    const i = cards.indexOf(card);
    cards.forEach((c, k) => { c.style.setProperty('--p', (k - i + cards.length) % cards.length); c.classList.remove('dealt'); });
    if (move) { void card.offsetWidth; card.classList.add('dealt'); }
    [...$('deckChips').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  }
  const isFront = c => c.style.getPropertyValue('--p') === '0';
  cards.forEach((c, i) => {
    const b = el('button', { type: 'button', textContent: c.dataset.name });
    b.addEventListener('click', () => { if (!isFront(c)) front(c, true); });
    c.addEventListener('click', () => front(isFront(c) ? cards[(i + 1) % cards.length] : c, true));
    $('deckChips').append(b);
  });
  front(cards[0]);
  if (!still) deck.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = deck.getBoundingClientRect();
    deck.style.setProperty('--rx', ((e.clientX - r.left) / r.width * 12).toFixed(1));
    deck.style.setProperty('--ry', ((.5 - (e.clientY - r.top) / r.height) * 8).toFixed(1));
  });
  deck.addEventListener('pointerleave', () => { deck.style.removeProperty('--rx'); deck.style.removeProperty('--ry'); });

  /* ---------- newsletter title: letters widen under the pointer ---------- */
  const title = $('newsTitle');
  if (!still && matchMedia('(hover:hover)').matches) {
    const text = title.textContent; title.setAttribute('aria-label', text);
    const letters = [...text].map(c => el('span', { textContent: c, ariaHidden: 'true' }));
    title.replaceChildren(...letters);
    title.addEventListener('pointermove', e => letters.forEach(s => {
      const r = s.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2)) / 260;
      s.style.fontStretch = Math.round(58 + 62 * Math.max(0, 1 - d)) + '%';
    }));
    title.addEventListener('pointerleave', () => letters.forEach(s => { s.style.fontStretch = ''; }));
  }

  /* ---------- CyberTutor AI: understanding a question ---------- */
  const STOP = new Set('a an the is are was be do does did i me my you your it its of to in on for and or with what whats which who how why when where can could should would will about tell explain please mean means meaning define definition between difference vs versus work works use used need best good thing some any there this that from get at by so if give show find link links resource resources stop prevent protect against avoid it'.split(' '));
  const clean = s => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9+\-' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const stem = w => w.length > 4 ? w.replace(/(?:'s|ies|es|s)$/, m => m === 'ies' ? 'y' : '') : w;
  const words = s => clean(s).split(' ').filter(w => w && !STOP.has(w)).map(stem);
  function near(a, b) { // same word, allowing one or two typing mistakes in longer ones
    if (a === b) return 1;
    const max = Math.min(a.length, b.length) >= 8 ? 2 : Math.min(a.length, b.length) >= 5 ? 1 : 0;
    if (!max || Math.abs(a.length - b.length) > max) return 0;
    let row = Array.from({ length: b.length + 1 }, (_, i) => i), before = null;
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) {
        next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
        if (before && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
      }
      before = row; row = next;
    }
    return row[b.length] <= max ? .8 : 0;
  }
  const index = Object.entries(KB).map(([id, e]) => ({ id, keys: e.k.map(k => ({ text: clean(k), w: words(k) })) }));
  // A precise topic beats a general one: "secure my cloud account" is about security, not "what is cloud"
  const BROAD = new Set(['cybersecurity', 'cyber security', 'information security', 'cloud', 'linux', 'ai', 'malware', 'work in cybersecurity', 'aws', 'azure']);
  function match(text) {
    const flat = ' ' + clean(text) + ' ', ws = words(text);
    let best = null;
    const exact = Object.keys(KB).find(id => clean(KB[id].ask) === clean(text));
    if (exact) return { id: exact, score: 99 };
    for (const { id, keys } of index) {
      let score = 0;
      for (const k of keys) {
        let s = 0;
        if (flat.includes(' ' + k.text + ' ')) s = 2 + k.text.length / 6;
        else if (k.w.length > 1 || k.w.length && k.text.split(' ').length < 3) {
          const got = k.w.map(w => Math.max(0, ...ws.map(x => near(x, w))));
          if (got.every(Boolean)) s = 1.6 * got.reduce((a, b) => a + b, 0) / got.length + k.w.join('').length / 9;
        }
        if (BROAD.has(k.text)) s *= .4;
        score = Math.max(score, s) + (s && score ? .35 : 0);
      }
      if (score && (!best || score > best.score)) best = { id, score };
    }
    return best;
  }
  const PROTECT = /\b(stop|prevent|avoid|protect|defend|block|safe|mitigate|remove|secure|fix|spot)\b/i;
  let lastId = null;
  function answer(text) {
    for (const [re, a, next] of window.CT_SMALLTALK) if (re.test(text.trim())) return { a: [a], next };
    const no = window.CT_REFUSE;
    if (no.test.test(text) && !PROTECT.test(text) && !/\b(been|got|was|get) hacked\b/i.test(text)) return { a: [no.a], r: no.r, next: no.next };
    let m = match(text);
    const wantsProtect = PROTECT.test(text);
    // "how do I stop it?" refers to the last answer
    if (lastId && (!m || /\b(it|that|this|them)\b/i.test(text) && m.score < 2.6) && (wantsProtect || /\b(more|learn|link|where)\b/i.test(text))) m = { id: lastId };
    if (m) {
      const e = KB[m.id]; lastId = m.id;
      const main = [].concat(e.a);
      return { a: wantsProtect && e.p ? [e.p] : main, r: e.r, links: e.links, next: e.next, protect: !wantsProtect && e.p };
    }
    if (wantsProtect && !words(text).length) return { a: ['Protect against what? Name a threat and I\'ll tell you how to defend against it.'], next: ['ransomware', 'phishing', 'bruteforce'] };
    const ws = words(text);
    const found = ws.length ? RES.filter(r => ws.some(w => w.length > 2 && (' ' + clean(r.n + ' ' + r.d)).includes(' ' + w))).slice(0, 5) : [];
    if (found.length) return { a: ['I don\'t have notes on that, but these library links look related.'], links: found.map(r => [r.n, r.u, r.d]), next: ['start', 'practice'] };
    return { a: ['I don\'t know that one. I cover security basics: networks, Linux, threats, cloud, AI, tools and careers. Try naming one topic, like "phishing" or "firewall".'], next: ['start', 'phishing', 'osi'] };
  }

  /* ---------- CyberTutor AI: the window ---------- */
  const bot = $('bot'), log = $('log'), opener = $('botOpen');
  function suggest(ids, protect) {
    const items = ids.map(id => KB[id].ask);
    if (protect) items.unshift('How do I protect against it?');
    $('botChips').replaceChildren(...items.slice(0, 3).map(t => {
      const b = el('button', { type: 'button', textContent: t }); b.addEventListener('click', () => ask(t)); return b;
    }));
  }
  function say(res) {
    const box = el('div', { className: 'it' }); let i = 0;
    res.a.forEach(par => {
      const p = el('p');
      par.split(' ').forEach(w => { const s = el('span', { className: 'w', textContent: w }); s.style.setProperty('--i', i++); p.append(s, ' '); });
      box.append(p);
    });
    const links = (res.links || []).concat((res.r || []).map(find).filter(Boolean).map(r => [r.n, r.u, r.d]));
    if (links.length) {
      const ul = el('ul'); ul.style.setProperty('--after', i * 18 + 'ms');
      links.forEach(([n, u, d]) => { const a = out('', u); a.append(el('b', { textContent: n })); if (d) a.append(el('span', { textContent: d })); ul.append(el('li', {}, a)); });
      box.append(ul);
    }
    log.append(box); suggest(res.next || [], res.protect);
    // long answers start at the top of the window, so they read from the first line
    log.scrollTop = Math.min(log.scrollHeight, box.offsetTop - log.offsetTop - 70);
  }
  let timer;
  function ask(text) {
    text = text.trim(); if (!text) return;
    open();
    log.append(el('div', { className: 'me', textContent: text }));
    log.scrollTop = log.scrollHeight; $('botChips').replaceChildren();
    bot.classList.add('thinking'); clearTimeout(timer);
    const res = answer(text);
    timer = setTimeout(() => { bot.classList.remove('thinking'); say(res); }, still ? 0 : 520);
  }
  function hello() { lastId = null; log.replaceChildren(); say({ a: ['Hi, I\'m CyberTutor AI. I explain cybersecurity in plain words and find links in the library. What would you like to know?'], next: ['start', 'phishing', 'firstcert'] }); }
  function open() {
    if (!bot.hidden) return;
    bot.hidden = false; opener.setAttribute('aria-expanded', 'true');
    if (!log.children.length) hello();
    if (matchMedia('(hover:hover)').matches) $('botQ').focus({ preventScroll: true });
  }
  function close() { bot.hidden = true; opener.setAttribute('aria-expanded', 'false'); opener.focus({ preventScroll: true }); }
  opener.addEventListener('click', open);
  $('botClose').addEventListener('click', close);
  $('botClear').addEventListener('click', () => { clearTimeout(timer); bot.classList.remove('thinking'); hello(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !bot.hidden) close(); });
  $('botForm').addEventListener('submit', e => { e.preventDefault(); ask($('botQ').value); $('botQ').value = ''; });
  $('heroAsk').addEventListener('submit', e => { e.preventDefault(); ask($('heroQ').value || $('heroQ').placeholder); $('heroQ').value = ''; });

  // The keyhole follows the pointer
  if (!still) addEventListener('pointermove', e => {
    document.querySelectorAll('.bot-face').forEach(f => {
      const r = f.getBoundingClientRect(); if (!r.width) return;
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1, k = Math.min(9, d / 22);
      f.style.setProperty('--ex', x / d * k + 'px'); f.style.setProperty('--ey', y / d * k + 'px');
    });
  }, { passive: true });

})();
