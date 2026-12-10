// Aditya Traders website: story animation, scroll reveals, wood cursor and enquiry forms.
import { animate, createTimeline, stagger, utils } from './anime.min.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const body = document.body;
if (reduced) document.documentElement.classList.add('reduced');

/* ---------- Business details (set once on <body>) ---------- */
const biz = {
  wa: (body.dataset.wa || '').replace(/\D/g, ''),
  phone: (body.dataset.phone || '').replace(/[^\d+]/g, ''),
  email: body.dataset.email || '',
};

const toastEl = $('.toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 4200);
}

function openWhatsApp(text) {
  if (!biz.wa) {
    navigator.clipboard?.writeText(text).catch(() => {});
    toast('Our WhatsApp number is being added. Your message was copied so you can paste it.');
    return;
  }
  window.open(`https://wa.me/${biz.wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}

function openEmail(subject, text) {
  if (!biz.email) { toast('Our email address is being added. Please use WhatsApp for now.'); return; }
  location.href = `mailto:${biz.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
}

$$('[data-wa-link]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  openWhatsApp(a.dataset.msg || 'Hello Aditya Traders');
}));
$$('[data-tel-link]').forEach((a) => {
  if (biz.phone) a.href = `tel:${biz.phone}`;
  else a.addEventListener('click', (e) => { e.preventDefault(); toast('Our phone number is being added. Please use WhatsApp for now.'); });
});
$$('[data-mail-link]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  openEmail('Enquiry from website', 'Hello Aditya Traders,\n\n');
}));

/* ---------- Forms -> WhatsApp message ---------- */
const forms = {
  'order-form': {
    subject: 'Bulk timber enquiry',
    build: (d) => [
      'Hello Aditya Traders, I want a bulk quote.',
      `Wood: ${d.wood}`,
      d.qty && `Quantity: ${d.qty}`,
      d.sizes && `Sizes: ${d.sizes}`,
      `Deliver to: ${d.city}`,
      `Needed: ${d.when}`,
      d.notes && `Notes: ${d.notes}`,
      `Name: ${d.name}`,
      `Phone: ${d.phone}`,
    ],
  },
  'book-form': {
    subject: 'Custom furniture booking',
    build: (d) => [
      'Hello Aditya Traders, I want to book a custom piece.',
      `Product: ${d.product}`,
      `Wood: ${d.wood}`,
      d.size && `Size or quantity: ${d.size}`,
      d.notes && `Design: ${d.notes}`,
      `Name: ${d.name}`,
      `Phone: ${d.phone}`,
      `City: ${d.city}`,
    ],
  },
  'mill-form': {
    subject: 'Sawmill wants to sell to Aditya Traders',
    build: (d) => [
      'Hello Aditya Traders, I own a sawmill and want to sell wood.',
      `Sawmill: ${d.mill}`,
      `Place: ${d.place}`,
      d.wood && `Wood available: ${d.wood}`,
      `Name: ${d.name}`,
      `Phone: ${d.phone}`,
    ],
  },
};

function readForm(form) {
  const err = $('.form-err', form);
  const data = Object.fromEntries(new FormData(form).entries());
  for (const k in data) data[k] = String(data[k]).trim();
  let problem = '';
  $$('input,select,textarea', form).forEach((el) => el.removeAttribute('aria-invalid'));
  for (const el of $$('[required]', form)) {
    if (!el.value.trim()) { el.setAttribute('aria-invalid', 'true'); problem ||= `Please fill in: ${el.closest('label').firstChild.textContent.trim()}`; }
  }
  const tel = $('input[type=tel]', form);
  if (!problem && tel && tel.value.replace(/\D/g, '').length < 10) {
    tel.setAttribute('aria-invalid', 'true');
    problem = 'Please enter a 10-digit phone number.';
  }
  err.hidden = !problem;
  err.textContent = problem;
  if (problem) { $('[aria-invalid=true]', form)?.focus(); return null; }
  return data;
}

for (const [id, cfg] of Object.entries(forms)) {
  const form = document.getElementById(id);
  if (!form) continue;
  const message = (d) => cfg.build(d).filter(Boolean).join('\n');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = readForm(form);
    if (d) openWhatsApp(message(d));
  });
  $$(`[data-mail-form="${id}"]`).forEach((b) => b.addEventListener('click', () => {
    const d = readForm(form);
    if (d) openEmail(cfg.subject, message(d));
  }));
}

// "Order Teak in bulk" style buttons pick the wood and jump to the form.
$$('[data-order]').forEach((b) => b.addEventListener('click', () => {
  const radio = $(`#order-form input[name=wood][value="${b.dataset.order}"]`);
  if (radio) radio.checked = true;
  $('#order').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  setTimeout(() => $('#order-form [name=qty]').focus({ preventScroll: true }), reduced ? 0 : 700);
}));
$$('[data-book]').forEach((b) => b.addEventListener('click', () => {
  const sel = $('#book-form [name=product]');
  sel.value = b.dataset.book;
  const book = $('#book');
  book.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  book.classList.remove('flash'); void book.offsetWidth; book.classList.add('flash');
}));

/* ---------- Header and mobile dock ---------- */
const nav = $('.nav');
const dock = $('.dock');
const hero = $('.hero');
addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', scrollY > 8);
  dock.classList.toggle('show', scrollY > hero.offsetHeight * 0.6);
}, { passive: true });
$('#yr').textContent = new Date().getFullYear();

/* ---------- Headline: words rise in ---------- */
const h1 = $('.split');
if (!reduced) {
  h1.innerHTML = h1.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
  animate($$('.w>span', h1), { translateY: ['110%', '0%'], opacity: [0, 1], duration: 900, delay: stagger(70, { start: 150 }), ease: 'out(4)' });
  animate($$('.hero-copy > :not(h1)'), { opacity: [0, 1], translateY: [16, 0], duration: 800, delay: stagger(110, { start: 550 }), ease: 'out(3)' });
}

/* ---------- Scroll reveals ---------- */
if (!reduced && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    const shown = entries.filter((e) => e.isIntersecting).map((e) => e.target);
    if (!shown.length) return;
    shown.forEach((el) => io.unobserve(el));
    animate(shown, { opacity: [0, 1], translateY: [26, 0], duration: 850, delay: stagger(110), ease: 'out(3)' });
    shown.forEach((el) => {
      if (el.classList.contains('about-map')) {
        animate('.map-route', { strokeDashoffset: [0, -120], duration: 3000, loop: true, ease: 'linear' });
      }
      if (el.classList.contains('diagram') || el.querySelector('.diagram')) {
        const nodes = $$('.node', el);
        if (nodes.length) animate(nodes, { opacity: [0, 1], duration: 700, delay: stagger(90, { start: 200 }), ease: 'out(3)' });
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => io.observe(el));
} else {
  $$('.reveal').forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; });
}

/* ---------- Wood cards tilt (mouse only) ---------- */
if (finePointer && !reduced) {
  $$('.wood-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

/* ---------- Wood cursor with sawdust (mouse only) ---------- */
if (finePointer) {
  body.classList.add('has-cursor');
  const cur = $('.cursor');
  const dot = $('.cursor-dot');
  const ring = $('.cursor-ring');
  let mx = -100, my = -100, rx = -100, ry = -100, lastX = 0, lastY = 0, dust = 0;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px,${my}px)`;
    cur.classList.remove('hide');
    const moved = Math.hypot(mx - lastX, my - lastY);
    if (!reduced && moved > 46 && dust < 14) {
      lastX = mx; lastY = my; dust++;
      const p = document.createElement('i');
      p.className = 'sawdust';
      p.style.left = mx + 'px'; p.style.top = my + 'px';
      body.appendChild(p);
      animate(p, {
        translateX: utils.random(-14, 14), translateY: utils.random(18, 40), rotate: utils.random(-180, 180),
        opacity: [0.9, 0], scale: [1, 0.4], duration: 900, ease: 'out(2)',
        onComplete: () => { p.remove(); dust--; },
      });
    }
  }, { passive: true });
  document.addEventListener('pointerleave', () => cur.classList.add('hide'));
  document.addEventListener('pointerover', (e) => {
    cur.classList.toggle('big', !!e.target.closest('a,button,label,select,[data-step]'));
  });
  (function follow() {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(follow);
  })();
}

/* ---------- Story animation ---------- */
const svg = $('#story');
const q = (s) => svg.querySelector(s);
const qa = (s) => [...svg.querySelectorAll(s)];

const truckPos = q('.truck-pos');
const spins = qa('.spin');
const stackPlanks = qa('.pk');
const countN = q('.count-n');
const routeLine = q('.route-line');
const routeLen = routeLine.getTotalLength();
routeLine.style.strokeDasharray = String(routeLen);
const routeTruck = q('.route-truck');
const trip = { t: 0 }; // 0 = first mill, 1 = North India
function placeRouteTruck() {
  const pt = routeLine.getPointAtLength(trip.t * routeLen);
  routeTruck.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
}

// Where each stack plank lands on the truck (stack top goes first).
const BED_X = 600, BED_Y = 325;
const slots = [[8, 50], [124, 50], [8, 38], [124, 38], [8, 26], [124, 26], [8, 14], [124, 14]];
const loadOrder = [...stackPlanks].reverse();

const L = { mill: 0, truck: 5000, load: 7000, road: 10400, craft: 17400, end: 24200 };
const TOTAL = 27400;

const tl = createTimeline({ autoplay: false, loop: true, defaults: { ease: 'inOut(2)' } });
// Starting state for every loop.
tl.set('#sc-mill', { opacity: 1 }, 0)
  .set('#sc-road', { opacity: 0 }, 0)
  .set('#sc-craft', { opacity: 0 }, 0)
  .set('#sc-end', { opacity: 0 }, 0)
  .set(q('.log'), { translateX: 0, opacity: 1 }, 0)
  .set(qa('.log .bark, .strip'), { translateY: 0, opacity: 1 }, 0)
  .set(qa('.cut-label'), { opacity: 0 }, 0)
  .set(q('.dust'), { opacity: 1 }, 0)
  .set(stackPlanks, { opacity: 0, translateX: 0, translateY: -24 }, 0)
  .set(q('.count'), { opacity: 0 }, 0)
  .set(truckPos, { translateX: -420, translateY: BED_Y, opacity: 1 }, 0)
  .set(q('.truck-load'), { opacity: 0 }, 0)
  .set(qa('.hills-near, .dashes'), { translateX: 0 }, 0)
  .set(q('.hills-far'), { translateX: 0 }, 0)
  .set(routeLine, { strokeDashoffset: routeLen }, 0)
  .set(trip, { t: 0 }, 0)
  .set(qa('#sc-craft .bp'), { opacity: 0, translateY: 60 }, 0)
  .set(q('.lid'), { opacity: 0, translateY: 60, rotate: 0 }, 0)
  .set(q('.strut'), { opacity: 0 }, 0)
  .set(qa('.dp'), { opacity: 0, translateX: 60 }, 0)
  .set(qa('.cp'), { opacity: 0, translateY: 40 }, 0)
  .set(qa('.sparkles path'), { opacity: 0, scale: 0.3 }, 0)
  .call(() => { countN.textContent = '0'; }, 0)
  .label('mill', L.mill);

// 1. The saw takes the bark slabs off the log, then cuts the centre piece into small pieces.
tl.add(q('.log'), { translateX: 150, duration: 1700, ease: 'inOut(1.5)' }, L.mill + 200)
  .add(qa('.log-skin, .log ellipse'), { opacity: 0, duration: 300 }, L.mill + 1900)
  .add(q('.bark-t'), { translateY: -34, opacity: 0, duration: 600, ease: 'in(2)' }, L.mill + 2150)
  .add(q('.bark-b'), { translateY: 40, opacity: 0, duration: 600, ease: 'in(2)' }, L.mill + 2150)
  .add(q('.cut-1'), { opacity: 1, duration: 300 }, L.mill + 2000)
  .add(q('.log'), { translateX: 220, duration: 800 }, L.mill + 2850)
  .add(q('.cut-1'), { opacity: 0, duration: 250 }, L.mill + 3300)
  .add(q('.cut-2'), { opacity: 1, duration: 300 }, L.mill + 3500)
  .add(qa('.strip'), { translateY: (el, i) => [-15, -5, 5, 15][i], duration: 500, ease: 'out(3)' }, L.mill + 3650)
  .add(qa('.strip'), { opacity: 0, duration: 400 }, L.mill + 4300)
  .add(stackPlanks, { opacity: 1, translateY: 0, duration: 300, delay: stagger(70), ease: 'out(3)' }, L.mill + 4250)
  .add(q('.cut-2'), { opacity: 0, duration: 250 }, L.mill + 4750)
  .add(q('.dust'), { opacity: 0, duration: 300 }, L.mill + 4300);

// 2. Truck arrives at the mill.
tl.label('truck', L.truck)
  .add(truckPos, { translateX: BED_X, duration: 1800, ease: 'out(3)' }, L.truck)
  .add(spins, { rotate: '+=720', duration: 1800, ease: 'out(3)' }, L.truck);

// 3. Pieces are loaded and counted.
tl.label('load', L.load).add(q('.count'), { opacity: 1, duration: 300 }, L.load);
loadOrder.forEach((pk, k) => {
  const sx = +pk.getAttribute('x'), sy = +pk.getAttribute('y');
  const dx = BED_X + slots[k][0] - sx, dy = BED_Y + slots[k][1] - sy;
  const at = L.load + 200 + k * 330;
  tl.add(pk, { translateX: dx, duration: 620, ease: 'inOut(2)' }, at)
    .add(pk, { translateY: [{ to: Math.min(dy, 0) - 70, duration: 310, ease: 'out(2)' }, { to: dy, duration: 310, ease: 'in(2)' }] }, at)
    .call(() => { countN.textContent = String((k + 1) * 120); }, at + 600);
});
tl.set(q('.truck-load'), { opacity: 1 }, L.load + 200 + 8 * 330 + 300)
  .set(stackPlanks, { opacity: 0 }, L.load + 200 + 8 * 330 + 300)
  .add(q('.count'), { opacity: 0, duration: 300 }, L.road - 300);

// 4. On the road to North India.
const ROAD = L.craft - L.road;
tl.label('road', L.road)
  .add('#sc-mill', { opacity: 0, duration: 600 }, L.road)
  .add('#sc-road', { opacity: 1, duration: 600 }, L.road)
  .add(truckPos, { translateX: 300, duration: 1400 }, L.road)
  .add(qa('.hills-near, .dashes'), { translateX: -960, duration: ROAD, ease: 'linear' }, L.road)
  .add(q('.hills-far'), { translateX: -480, duration: ROAD, ease: 'linear' }, L.road)
  .add(spins, { rotate: '+=2880', duration: ROAD, ease: 'linear' }, L.road)
  .add(q('.truck-body'), { translateY: [0, -3, 0, -2, 0, -3, 0, -2, 0], duration: ROAD, ease: 'linear' }, L.road)
  .add(routeLine, { strokeDashoffset: 0, duration: ROAD - 600, ease: 'inOut(1.2)' }, L.road + 300)
  .add(trip, { t: 1, duration: ROAD - 600, ease: 'inOut(1.2)' }, L.road + 300);

// 5. The wood becomes beds and decor.
tl.label('craft', L.craft)
  .add(truckPos, { translateX: 1100, duration: 900, ease: 'in(2)' }, L.craft)
  .add(spins, { rotate: '+=540', duration: 900, ease: 'in(2)' }, L.craft)
  .add('#sc-road', { opacity: 0, duration: 600 }, L.craft + 600)
  .add('#sc-craft', { opacity: 1, duration: 600 }, L.craft + 600)
  .add(qa('#sc-craft .bp'), { opacity: 1, translateY: 0, duration: 520, delay: stagger(110), ease: 'out(3)' }, L.craft + 1000)
  .add(q('.lid'), { opacity: 1, translateY: 0, duration: 520, ease: 'out(3)' }, L.craft + 1800)
  .add(q('.lid'), { rotate: -13, duration: 900, ease: 'inOut(3)' }, L.craft + 2600)
  .add(q('.strut'), { opacity: 1, duration: 300 }, L.craft + 2700)
  .add(qa('.dp'), { opacity: 1, translateX: 0, duration: 600, delay: stagger(160), ease: 'out(3)' }, L.craft + 2400)
  .add(qa('.cp'), { opacity: 1, translateY: 0, duration: 600, delay: stagger(220), ease: 'out(3)' }, L.craft + 3000)
  .add(qa('.sparkles path'), { opacity: [0, 1, 0], scale: [0.3, 1.1, 0.6], duration: 1400, delay: stagger(200) }, L.craft + 3400)
  .add(q('.lid'), { rotate: 0, duration: 700 }, L.craft + 4600)
  .add(q('.strut'), { opacity: 0, duration: 200 }, L.craft + 4700);

// End card.
tl.label('end', L.end)
  .add('#sc-end', { opacity: 1, duration: 600 }, L.end)
  .add('#sc-end', { opacity: 1, duration: 10 }, TOTAL - 10);

// Endless small loops: blade spin and sawdust.
const loops = [
  animate(q('.blade'), { rotate: 360, duration: 700, loop: true, ease: 'linear', autoplay: false }),
  animate(qa('.dust circle'), {
    translateX: () => utils.random(-60, 60), translateY: () => utils.random(-50, -10),
    opacity: [1, 0], duration: 700, delay: stagger(110), loop: true, ease: 'out(2)', autoplay: false,
  }),
];

// Step buttons, progress bar and play/pause.
const stepBtns = $$('.story-steps button');
const stepAt = [L.mill, L.truck, L.load, L.road, L.craft];
const bar = $('.story-progress i');
const toggle = $('.story-toggle');
let userPaused = reduced;
let visible = true;

function syncUI() {
  const t = tl.currentTime % TOTAL;
  bar.style.transform = `scaleX(${(t / TOTAL).toFixed(4)})`;
  let idx = 0;
  stepAt.forEach((s, i) => { if (t >= s) idx = i; });
  stepBtns.forEach((b, i) => { b.classList.toggle('on', i === idx); b.setAttribute('aria-current', i === idx ? 'step' : 'false'); });
}
tl.onUpdate = () => { placeRouteTruck(); syncUI(); };

function setPlaying(on) {
  if (on) { tl.play(); loops.forEach((a) => a.play()); }
  else { tl.pause(); loops.forEach((a) => a.pause()); }
  toggle.setAttribute('aria-pressed', String(!on));
  toggle.setAttribute('aria-label', on ? 'Pause the animation' : 'Play the animation');
}

toggle.addEventListener('click', () => {
  userPaused = toggle.getAttribute('aria-pressed') !== 'true';
  setPlaying(!userPaused && visible);
});
stepBtns.forEach((b, i) => b.addEventListener('click', () => {
  // Jump to the step; when paused, show the finished look of that step.
  const hold = { mill: 4600, truck: 1900, load: 3200, road: 6600, craft: 4400 }[b.dataset.step];
  tl.seek(userPaused ? stepAt[i] + hold : stepAt[i]);
  placeRouteTruck();
  syncUI();
}));

new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  setPlaying(visible && !userPaused);
}, { threshold: 0.2 }).observe($('.story-frame'));

if (reduced) {
  tl.seek(L.craft + 4400);
  placeRouteTruck();
  setPlaying(false);
  syncUI();
}
