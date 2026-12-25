'use strict';
/* Nexora Digital — main.js
   Mobile nav, scroll reveal, counters, portfolio filter,
   quote calculator (USD/PKR), contact form, FAQ chatbot. */

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ---------- Year ---------- */
$('#year').textContent = new Date().getFullYear();

/* ---------- Mobile navigation ---------- */
const navToggle = $('#navToggle');
const primaryNav = $('#primaryNav');
function closeNav() {
  primaryNav.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Open navigation menu');
}
navToggle.addEventListener('click', () => {
  const open = primaryNav.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
});
$$('#primaryNav a').forEach(a => a.addEventListener('click', closeNav));
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeNav(); closeChat(); } });
document.addEventListener('click', e => {
  if (primaryNav.classList.contains('open') && !e.target.closest('.site-header')) closeNav();
});

/* ---------- Active nav link ---------- */
const navLinks = $$('#primaryNav a[href^="#"]');
const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach(s => navObserver.observe(s));

/* ---------- Scroll reveal ---------- */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      entry.target.style.transitionDelay = (i % 3) * 90 + 'ms';
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
$$('.reveal').forEach(el => revealObserver.observe(el));

/* ---------- Animated counters ---------- */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.count);
    counterObserver.unobserve(el);
    if (reducedMotion) { el.textContent = target; return; }
    const start = performance.now(), dur = 1300;
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(start);
  });
}, { threshold: 0.6 });
$$('[data-count]').forEach(el => counterObserver.observe(el));

/* ---------- Portfolio filter ---------- */
$$('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.filter-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    const f = btn.dataset.filter;
    $$('#portfolioGrid .project').forEach(card => {
      card.classList.toggle('hidden', f !== 'all' && card.dataset.kind !== f);
    });
  });
});

/* ---------- Quote calculator ---------- */
const BUNDLES = {
  starter: { name: 'Starter Website', price: 80,  pages: 1 },
  growth:  { name: 'Business Growth', price: 150, pages: 5 },
  brand:   { name: 'Complete Brand',  price: 250, pages: 10 }
};
const EXTRA_PAGE_USD = 15;
const PKR_RATE = 280; // indicative only; confirmed in written quote
let currency = 'USD';

const calcBundle = $('#calcBundle');
const calcPages = $('#calcPages');
const pagesOut = $('#pagesOut');

function money(usd) {
  if (currency === 'USD') return '$' + usd.toLocaleString('en-US');
  return 'PKR ' + (Math.round(usd * PKR_RATE / 500) * 500).toLocaleString('en-PK');
}

function currentQuote() {
  const bundle = BUNDLES[calcBundle.value];
  const pages = Number(calcPages.value);
  const extraPages = Math.max(0, pages - bundle.pages);
  const lines = [[bundle.name + ' bundle', bundle.price]];
  if (extraPages > 0) lines.push([extraPages + ' extra page' + (extraPages > 1 ? 's' : '') + ' × $15', extraPages * EXTRA_PAGE_USD]);
  $$('.addon:checked').forEach(a => lines.push([a.dataset.name, Number(a.value)]));
  const total = lines.reduce((sum, [, v]) => sum + v, 0);
  return { bundle, pages, extraPages, lines, total };
}

function renderQuote() {
  const q = currentQuote();
  pagesOut.textContent = q.pages;
  $('#pagesHint').textContent = q.extraPages > 0
    ? q.bundle.name + ' includes ' + q.bundle.pages + ' page(s) — ' + q.extraPages + ' extra × $15 added.'
    : q.bundle.name + ' includes ' + q.bundle.pages + ' page(s). Extra pages are $15 each.';
  $('#quoteTotal').textContent = money(q.total);
  $('#quoteLines').innerHTML = q.lines
    .map(([label, v]) => '<li><span>' + label + '</span><strong>' + money(v) + '</strong></li>').join('');
  $('#advanceLine').textContent = 'Advance due (50%): ' + money(q.total / 2) + ' · on delivery: ' + money(q.total / 2);
}
[calcBundle, calcPages, ...$$('.addon')].forEach(el => el.addEventListener('input', renderQuote));
[calcBundle, ...$$('.addon')].forEach(el => el.addEventListener('change', renderQuote));

function setCurrency(cur) {
  currency = cur;
  $('#curUSD').classList.toggle('active', cur === 'USD');
  $('#curPKR').classList.toggle('active', cur === 'PKR');
  $('#curUSD').setAttribute('aria-pressed', String(cur === 'USD'));
  $('#curPKR').setAttribute('aria-pressed', String(cur === 'PKR'));
  renderQuote();
}
$('#curUSD').addEventListener('click', () => setCurrency('USD'));
$('#curPKR').addEventListener('click', () => setCurrency('PKR'));

/* Bundle cards -> calculator */
$$('.pick-bundle').forEach(btn => btn.addEventListener('click', () => {
  calcBundle.value = btn.dataset.bundle;
  calcPages.value = BUNDLES[btn.dataset.bundle].pages;
  renderQuote();
  $('#calculator').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
}));

/* Calculator -> contact form */
$('#useQuote').addEventListener('click', () => {
  const q = currentQuote();
  $('#fQuote').value = q.bundle.name + ' · ' + q.pages + ' pages · estimate ' + money(q.total) +
    (currency === 'PKR' ? ' (indicative)' : '') + ' · 50% advance ' + money(q.total / 2);
  const sel = $('#fBundle');
  [...sel.options].forEach(o => { if (o.text.startsWith(q.bundle.name)) sel.value = o.value || o.text; });
  sel.selectedIndex = [...sel.options].findIndex(o => o.text.startsWith(q.bundle.name));
  $('#contact').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  $('#fName').focus({ preventScroll: true });
});
renderQuote();

/* ---------- Contact form ---------- */
const form = $('#contactForm');
function setError(input, errEl, msg) {
  errEl.textContent = msg;
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  return !msg;
}
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#fName'), business = $('#fBusiness'), message = $('#fMessage');
  const okName = setError(name, $('#eName'), name.value.trim().length >= 2 ? '' : 'Please enter your name.');
  const okBiz = setError(business, $('#eBusiness'), business.value.trim().length >= 3 ? '' : 'Please enter your business type and city.');
  const okMsg = setError(message, $('#eMessage'), message.value.trim().length >= 10 ? '' : 'Please describe what you need (at least 10 characters).');
  const status = $('#formStatus');
  if (!okName || !okBiz || !okMsg) {
    status.textContent = 'Please fix the highlighted fields and try again.';
    status.style.color = 'var(--danger)';
    (okName ? (okBiz ? message : business) : name).focus();
    return;
  }
  const quote = $('#fQuote').value.trim();
  const text =
    'Assalam-o-Alaikum / Hello Nexora Digital,\n' +
    'My name is ' + name.value.trim() + '.\n' +
    'Business: ' + business.value.trim() + '\n' +
    'Interested bundle: ' + $('#fBundle').value + '\n' +
    (quote ? 'Calculator estimate: ' + quote + '\n' : '') +
    'What I need: ' + message.value.trim() + '\n' +
    'Please confirm scope, timeline and final price. Thank you!';
  $('#preparedMessage').value = text;
  // wa.me share link (no number hardcoded): opens WhatsApp share picker
  $('#sendWhatsApp').href = 'https://wa.me/?text=' + encodeURIComponent(text);
  $('#sendActions').hidden = false;
  status.style.color = '';
  status.textContent = '✓ Your message is ready below. Send it via Fiverr (safest) or share it on WhatsApp.';
  $('#sendActions').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
});
['fName', 'fBusiness', 'fMessage'].forEach(id => {
  $('#' + id).addEventListener('input', e => e.target.setAttribute('aria-invalid', 'false'));
});
$('#copyMessage').addEventListener('click', async () => {
  const ta = $('#preparedMessage');
  try {
    await navigator.clipboard.writeText(ta.value);
    $('#copyMessage').textContent = '✓ Copied!';
  } catch {
    ta.select(); document.execCommand('copy');
    $('#copyMessage').textContent = '✓ Copied!';
  }
  setTimeout(() => { $('#copyMessage').textContent = 'Copy message'; }, 2200);
});

/* ---------- Back to top ---------- */
const toTop = $('#toTop');
window.addEventListener('scroll', () => { toTop.hidden = window.scrollY < 700; }, { passive: true });
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));

/* ---------- FAQ chatbot (rule-based) ---------- */
const chatFab = $('#chatFab'), chatPanel = $('#chatPanel'),
      chatMessages = $('#chatMessages'), chatInput = $('#chatInput');
let chatOpened = false;

const ANSWERS = {
  price: [
    'Our bundles: Starter Website $80 (1 page), Business Growth $150 (5 pages + AI chatbot) ⭐, Complete Brand $250 (10 pages + full brand kit). In Pakistan, starter sites are PKR 15,000–25,000. Try the calculator in the Pricing section for an instant estimate!',
    'Simple pricing, no hidden extras: $80 / $150 / $250 depending on pages and features. Add-ons like an SEO article are $20–30. Scroll to Pricing and play with the calculator — it even switches USD/PKR.'
  ],
  services: [
    'We build: business websites (WordPress/Blogger/custom), AI FAQ chatbots, WhatsApp booking, logo + social kits, SEO articles/blogs, and Shopify store design. Most clients pick the $150 Business Growth bundle because it combines website + chatbot + booking.',
    'Think of us as your online front desk: website, chatbot answering 24/7, WhatsApp booking, branding and SEO — all founder-led, so you deal with one person start to finish.'
  ],
  process: [
    'Process: 1) Tell us about your business and see a relevant demo. 2) Order on Fiverr or pay 50% advance. 3) We build and you review. 4) Launch, final 50% on delivery, plus a simple handover guide.',
    'It starts with a free chat about your business — no payment needed to ask questions. Once scope is confirmed in writing, work begins on platform order or 50% advance.'
  ],
  advance: [
    'Payment is 50% advance to start and 50% on delivery for direct work — or order on Fiverr for full platform protection. We never start work on screenshots or unverified receipts, and you should never pay anyone who asks that way.',
    'Safe options: Fiverr order (recommended for first orders), or 50/50 direct. The final price is always confirmed in writing before any payment.'
  ],
  demo: [
    'Yes! Open the Portfolio section: luxury salon, restaurant/café (menu filter + cart + reservation) and clinic demos, plus Azhar Sonu Salon and OD2D Café demos. They are fictional businesses, clearly labelled DEMO. EarnSmart USA and our founder portfolio are live projects.',
    'Demos are the best proof — tap Portfolio above and try booking on the salon demo or filtering the restaurant menu. That is the experience your customers would get.'
  ],
  timeline: [
    'Typical timelines once content is ready: Starter a few days, Business Growth about a week, Complete Brand 1–2 weeks. Your written quote confirms the exact timeline before we start.',
    'Speed depends mostly on photos/text from you. With content ready, most sites launch within days to two weeks depending on the bundle.'
  ],
  contact: [
    'Fastest safe route: message us on Fiverr (username in the About section) or use the contact form at the bottom — it prepares a ready-to-send message for Fiverr or WhatsApp.',
    'Use the contact form below and it will write your message for you, or reach us via Fiverr/LinkedIn from the Contact section. Replies usually the same day (Pakistan time).'
  ],
  seo: [
    'Every bundle includes basic SEO setup; Growth and Complete add deeper optimisation. SEO articles are $20–30 each. We never guarantee rankings — nobody honest can — but we build the structure Google needs.',
    'Our own EarnSmart USA blog (linked in Blog section) shows the SEO/content system in action, live.'
  ],
  shopify: [
    'Yes, we design Shopify stores and can also start free-first with catalogue + WhatsApp ordering if budget is tight. Tell us what you sell in the contact form.',
    'Shopify design is available as part of Complete Brand or as a custom quote. Share your product type and we will advise honestly.'
  ],
  greeting: [
    'Hello! 👋 Welcome to Nexora Digital. Ask me about prices, services, demos or how ordering works — or tap a quick question below.',
    'Hi there! Looking for a website for your salon, café, clinic or shop? Ask me anything, or tap Prices to start.'
  ],
  thanks: ['You are most welcome! If you are ready, the contact form below prepares your message in seconds. 😊'],
  fallback: [
    'Good question — I am a simple assistant, so for that one the founder should answer personally. Use the contact form below or Fiverr, and mention your question. Meanwhile, try asking about prices, services, process or demos.',
    'I do not want to guess on that. Please send it via the contact form/Fiverr for an accurate answer. I can instantly help with: prices, services, advance payment, timeline, demos.'
  ]
};
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

function botReply(raw) {
  const t = ' ' + raw.toLowerCase() + ' ';
  if (/\b(hi|hello|hey|salam|assalam)\b/.test(t)) return pick(ANSWERS.greeting);
  if (/(thank|shukria|great|nice)/.test(t)) return pick(ANSWERS.thanks);
  if (/(price|cost|charge|rate|pkr|rupee|dollar|\$|package|bundle|kitna|kitne)/.test(t)) return pick(ANSWERS.price);
  if (/(advance|payment|pay|deposit|fiverr order|bank)/.test(t)) return pick(ANSWERS.advance);
  if (/(demo|example|sample|portfolio|previous work)/.test(t)) return pick(ANSWERS.demo);
  if (/(time|long|days|delivery|deadline|fast|jaldi)/.test(t)) return pick(ANSWERS.timeline);
  if (/(seo|google|rank|blog|article|adsense)/.test(t)) return pick(ANSWERS.seo);
  if (/(shopify|store|shop|ecommerce|e-commerce|sell online)/.test(t)) return pick(ANSWERS.shopify);
  if (/(contact|whatsapp|email|phone|number|message you|reach)/.test(t)) return pick(ANSWERS.contact);
  if (/(process|how.*work|start|order|steps|begin)/.test(t)) return pick(ANSWERS.process);
  if (/(service|website|chatbot|logo|booking|design|offer|kya)/.test(t)) return pick(ANSWERS.services);
  return pick(ANSWERS.fallback);
}

function addMsg(text, who) {
  const div = document.createElement('div');
  div.className = 'msg ' + who;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}
function askBot(question) {
  addMsg(question, 'user');
  const typing = addMsg('Typing…', 'bot');
  setTimeout(() => { typing.textContent = botReply(question); chatMessages.scrollTop = chatMessages.scrollHeight; }, 450);
}
function openChat() {
  chatPanel.hidden = false;
  chatFab.setAttribute('aria-expanded', 'true');
  if (!chatOpened) {
    chatOpened = true;
    addMsg(pick(ANSWERS.greeting), 'bot');
  }
  chatInput.focus();
}
function closeChat() {
  if (chatPanel.hidden) return;
  chatPanel.hidden = true;
  chatFab.setAttribute('aria-expanded', 'false');
}
chatFab.addEventListener('click', () => chatPanel.hidden ? openChat() : closeChat());
$('#chatClose').addEventListener('click', () => { closeChat(); chatFab.focus(); });
$('#chatForm').addEventListener('submit', e => {
  e.preventDefault();
  const q = chatInput.value.trim();
  if (!q) return;
  chatInput.value = '';
  askBot(q);
});
$$('.chat-quick button').forEach(btn => btn.addEventListener('click', () => {
  const labels = { price: 'What are your prices?', services: 'What services do you offer?', process: 'How does the process work?', advance: 'How does advance payment work?', demo: 'Can I see demos?', contact: 'How can I contact you?' };
  askBot(labels[btn.dataset.q] || btn.textContent);
}));
