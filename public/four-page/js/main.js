/* Luberto's Bakery & Deli: shared interactions for the 4-page site */

const BUSINESS_EMAIL = 'lubertospipersville@gmail.com';

/* --------------------------------------------------------------------------
   Opening hours and open status (Eastern Time)
   -------------------------------------------------------------------------- */
const HOURS = {
  0: { open: 9 * 60, close: 20 * 60 },
  1: null,
  2: { open: 7 * 60, close: 20 * 60 },
  3: { open: 7 * 60, close: 20 * 60 },
  4: { open: 7 * 60, close: 20 * 60 },
  5: { open: 7 * 60, close: 21 * 60 },
  6: { open: 7 * 60, close: 21 * 60 }
};
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

const easternFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

function getEasternNow(date = new Date()) {
  const parts = {};
  for (const part of easternFormatter.formatToParts(date)) {
    if (part.type !== 'literal') parts[part.type] = part.value;
  }
  let hour = Number(parts.hour);
  if (hour === 24) hour = 0;
  return {
    weekday: WEEKDAY_INDEX[parts.weekday],
    minutes: hour * 60 + Number(parts.minute)
  };
}

function formatMinutes(minutes) {
  const hour24 = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${String(mins).padStart(2, '0')} ${suffix}`;
}

function getOpenState(now = getEasternNow()) {
  const today = HOURS[now.weekday];
  if (today && now.minutes >= today.open && now.minutes < today.close) {
    return { open: true, text: `Open now until ${formatMinutes(today.close)}` };
  }
  if (today && now.minutes < today.open) {
    return { open: false, text: `Closed until ${formatMinutes(today.open)}` };
  }
  for (let offset = 1; offset <= 7; offset += 1) {
    const day = (now.weekday + offset) % 7;
    if (HOURS[day]) {
      return {
        open: false,
        text: `Closed until ${DAY_NAMES[day]} at ${formatMinutes(HOURS[day].open)}`
      };
    }
  }
  return { open: false, text: 'Call for hours' };
}

function updateHours() {
  const now = getEasternNow();
  const state = getOpenState(now);

  document.querySelectorAll('[data-hero-hours]').forEach((element) => {
    element.textContent = state.text;
  });

  document.querySelectorAll('[data-open-status]').forEach((pill) => {
    pill.hidden = false;
    pill.classList.toggle('is-open', state.open);
    pill.textContent = state.open ? 'Open now' : 'Closed now';
  });

  document.querySelectorAll('[data-hours-list] .hours-row').forEach((row) => {
    const isToday = Number(row.dataset.day) === now.weekday;
    row.classList.toggle('is-today', isToday);
    const dayCell = row.querySelector('.hours-day');
    if (!dayCell) return;
    const existing = dayCell.querySelector('.today-tag');
    if (isToday && !existing) {
      const tag = document.createElement('span');
      tag.className = 'today-tag';
      tag.textContent = 'Today';
      dayCell.appendChild(tag);
    } else if (!isToday && existing) {
      existing.remove();
    }
  });
}

/* --------------------------------------------------------------------------
   Mobile navigation
   -------------------------------------------------------------------------- */
function initNavigation() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('siteNav');
  if (!toggle || !nav) return;

  const desktop = window.matchMedia('(min-width: 840px)');

  const setOpen = (open) => {
    nav.hidden = !open;
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  toggle.addEventListener('click', () => setOpen(nav.hidden));

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a') && !desktop.matches) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !nav.hidden && !desktop.matches) {
      setOpen(false);
      toggle.focus();
    }
  });

  const sync = () => {
    if (desktop.matches) {
      nav.hidden = false;
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    } else {
      nav.hidden = true;
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    }
  };

  sync();
  if (typeof desktop.addEventListener === 'function') {
    desktop.addEventListener('change', sync);
  } else if (typeof desktop.addListener === 'function') {
    desktop.addListener(sync);
  }
}

/* --------------------------------------------------------------------------
   Contact form: validate, then open an email draft
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    name: {
      input: document.getElementById('contactName'),
      error: document.getElementById('contactNameError'),
      validate: (value) => (value.trim() ? '' : 'Enter your name.')
    },
    email: {
      input: document.getElementById('contactEmail'),
      error: document.getElementById('contactEmailError'),
      validate: (value) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Enter a valid email address.'
    },
    phone: {
      input: document.getElementById('contactPhone'),
      error: document.getElementById('contactPhoneError'),
      validate: (value) => {
        const digits = value.replace(/\D/g, '');
        return digits.length >= 7 && digits.length <= 15
          ? ''
          : 'Enter a phone number with 7 to 15 digits.';
      }
    },
    message: {
      input: document.getElementById('contactMessage'),
      error: document.getElementById('contactMessageError'),
      validate: (value) => (value.trim() ? '' : 'Tell us how we can help.')
    }
  };
  const status = document.getElementById('contactStatus');

  const setError = (field, message) => {
    field.error.textContent = message;
    field.error.hidden = !message;
    if (message) field.input.setAttribute('aria-invalid', 'true');
    else field.input.removeAttribute('aria-invalid');
  };

  Object.values(fields).forEach((field) => {
    field.input.addEventListener('input', () => {
      if (field.input.getAttribute('aria-invalid') === 'true') setError(field, '');
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let firstInvalid = null;

    Object.values(fields).forEach((field) => {
      const message = field.validate(field.input.value);
      setError(field, message);
      if (message && !firstInvalid) firstInvalid = field.input;
    });

    if (firstInvalid) {
      if (status) status.hidden = true;
      firstInvalid.focus();
      return;
    }

    const name = fields.name.input.value.trim();
    const email = fields.email.input.value.trim();
    const phone = fields.phone.input.value.trim();
    const message = fields.message.input.value.trim();
    const subject = `Website inquiry from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\n\nMessage:\n${message}`;
    const mailto = `mailto:${BUSINESS_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    if (status) {
      status.hidden = false;
      status.textContent =
        'Your email app should open with your message ready to send. If it does not open, call (215) 766-2744 or email lubertospipersville@gmail.com.';
    }
    const emailLink = document.createElement('a');
    emailLink.href = mailto;
    emailLink.hidden = true;
    document.body.appendChild(emailLink);
    emailLink.click();
    emailLink.remove();
  });
}

/* --------------------------------------------------------------------------
   Footer year and boot
   -------------------------------------------------------------------------- */
function initFooter() {
  document.querySelectorAll('[data-year]').forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });
}

initNavigation();
updateHours();
window.setInterval(updateHours, 60000);
initContactForm();
initFooter();
