// ---------- Mobile nav ----------
const nav = document.querySelector('.nav');
const toggle = document.getElementById('navToggle');
const links = document.getElementById('navLinks');

function setMenu(open) {
  links.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
toggle.addEventListener('click', () => setMenu(!links.classList.contains('is-open')));
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Border under nav once scrolled
window.addEventListener('scroll', () => nav.classList.toggle('is-scrolled', window.scrollY > 10), { passive: true });

// ---------- Active nav link ----------
const navAnchors = [...links.querySelectorAll('a:not(.btn)')];
const spy = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navAnchors.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['menu', 'story', 'gallery', 'visit'].forEach(id => spy.observe(document.getElementById(id)));

// ---------- Menu tabs ----------
const tabs = document.querySelectorAll('.tab');
const cards = document.querySelectorAll('.card');
tabs.forEach(tab => tab.addEventListener('click', () => {
  tabs.forEach(t => { t.classList.toggle('is-active', t === tab); t.setAttribute('aria-selected', t === tab); });
  cards.forEach(card => { card.hidden = card.dataset.cat !== tab.dataset.filter; });
}));

// ---------- Today's hours ----------
const today = new Date().getDay();
const todayRow = document.querySelector(`.hours tr[data-day="${today}"]`);
if (todayRow) {
  todayRow.classList.add('is-today');
  document.getElementById('todayHours').textContent = todayRow.querySelector('td').textContent;
}
document.getElementById('year').textContent = new Date().getFullYear();

// ---------- Scroll reveal ----------
const revealEls = document.querySelectorAll('.section__head, .story__copy, .gallery__grid figure, .visit__info, .visit__map, .book__copy, .form');
const revealer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealer.unobserve(entry.target); }
  });
}, { threshold: 0.12 });
revealEls.forEach(el => { el.classList.add('reveal'); revealer.observe(el); });

// ---------- Booking form ----------
const form = document.getElementById('bookingForm');
const success = document.getElementById('formSuccess');
const dateInput = document.getElementById('date');
const guests = document.getElementById('guests');

const toISO = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
dateInput.min = toISO(new Date());

document.querySelectorAll('.stepper button').forEach(btn => btn.addEventListener('click', () => {
  const next = (parseInt(guests.value, 10) || 1) + Number(btn.dataset.step);
  guests.value = Math.min(12, Math.max(1, next));
}));

const rules = {
  name: v => v.trim().length >= 2 || 'Please tell us your name.',
  phone: v => /^\+?[\d\s-]{9,15}$/.test(v.trim()) || 'Enter a valid phone number, e.g. 024 000 0000.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Enter a valid email address.',
  date: v => {
    if (!v) return 'Pick a date.';
    if (v < dateInput.min) return 'That date has already passed.';
    if (new Date(v + 'T00:00').getDay() === 0) return 'Bookings aren’t taken on Sundays — just walk in!';
    return true;
  },
  time: v => !!v || 'Pick a time.',
  guests: v => (Number(v) >= 1 && Number(v) <= 12) || 'We can seat 1–12 guests. Call us for bigger groups.',
};

function check(input) {
  const result = rules[input.name](input.value);
  const field = input.closest('.field');
  const msg = result === true ? '' : result;
  field.classList.toggle('has-error', !!msg);
  field.querySelector('.error').textContent = msg;
  input.setAttribute('aria-invalid', !!msg);
  return !msg;
}

Object.keys(rules).forEach(name => {
  const input = form.elements[name];
  input.addEventListener('blur', () => check(input));
  input.addEventListener('input', () => { if (input.closest('.field').classList.contains('has-error')) check(input); });
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const inputs = Object.keys(rules).map(n => form.elements[n]);
  const results = inputs.map(check);
  const firstBad = inputs[results.indexOf(false)];
  if (firstBad) { firstBad.focus(); success.hidden = true; return; }

  const name = form.elements.name.value.trim().split(' ')[0];
  const when = new Date(dateInput.value + 'T00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  success.textContent = `Thanks, ${name}! Your table for ${guests.value} on ${when} at ${form.elements.time.value} is requested. We'll call you to confirm.`;
  success.hidden = false;
  form.reset();
  guests.value = 2;
});
