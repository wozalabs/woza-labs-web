/* Contact form: one panel, sliding in from the right, that adapts to the button that opened it.
   ENDPOINT is the address of the form service that forwards to MAIL.
   While it is empty, "Send" opens the visitor's email app with the message ready.
   Without JavaScript the links keep working as plain mailto links. */
(() => {
const ENDPOINT = '';
const MAIL = 'hello@wozalabs.com';
const es = document.documentElement.lang.startsWith('es');
// Longest text accepted in each field. This guides visitors; the server behind ENDPOINT must apply the same limits.
const MAX = { name: 100, email: 254, extra: 200, message: 1500 };
const T = es ? {
  name: 'Nombre', email: 'Correo', message: 'Mensaje', optional: 'opcional', send: 'Enviar', sending: 'Enviando…', close: 'Cerrar',
  privacy: 'Trataremos tus datos según nuestra <a href="privacy_es.html" target="_blank">política de privacidad</a>.',
  need: { name: 'Escribe tu nombre.', email: 'Escribe un correo válido, como nombre@empresa.com.', extra: 'Pega un enlace a tu portfolio o LinkedIn.', message: 'Escribe un mensaje.' },
  okTitle: 'Gracias, lo hemos recibido.', okText: 'Te responderemos por correo.',
  mailTitle: 'Tu mensaje está listo.', mailText: `Lo hemos abierto en tu correo: solo falta que le des a enviar. Si no se ha abierto, escríbenos a <a href="mailto:${MAIL}">${MAIL}</a>.`,
  fail: `No se ha podido enviar. Inténtalo de nuevo o escríbenos a <a href="mailto:${MAIL}">${MAIL}</a>.`,
  kinds: {
    project: { kicker: 'Para la industria', title: 'Cuéntanos tu proyecto', extra: 'Empresa', message: '¿Qué te gustaría resolver?', subject: 'Proyecto con Woza' },
    ventures: { kicker: 'Para socios e inversores', title: 'Hablemos de nuevas compañías', extra: 'Empresa o fondo', message: '¿Qué tienes en mente?', subject: 'Nuevas compañías con Woza' },
    cases: { kicker: 'Casos', title: 'Solicita más información', extra: 'Empresa', message: '¿Qué caso o sector te interesa?', subject: 'Consulta sobre casos' },
    team: { kicker: 'Equipo', title: 'Únete al equipo', extra: 'Portfolio o LinkedIn', message: '¿Qué te gustaría construir?', subject: 'Unirme a Woza' },
    general: { kicker: 'Contacto', title: 'Escríbenos', extra: 'Empresa', message: '¿En qué podemos ayudarte?', subject: 'Contacto desde la web' }
  }
} : {
  name: 'Name', email: 'Email', message: 'Message', optional: 'optional', send: 'Send', sending: 'Sending…', close: 'Close',
  privacy: 'We handle your data as set out in our <a href="privacy.html" target="_blank">privacy policy</a>.',
  need: { name: 'Enter your name.', email: 'Enter a valid email, like name@company.com.', extra: 'Paste a link to your portfolio or LinkedIn.', message: 'Write a message.' },
  okTitle: 'Thank you, we’ve got it.', okText: 'We’ll reply by email.',
  mailTitle: 'Your message is ready.', mailText: `We’ve opened it in your email app: just press send. If it didn’t open, write to us at <a href="mailto:${MAIL}">${MAIL}</a>.`,
  fail: `It couldn’t be sent. Try again or write to us at <a href="mailto:${MAIL}">${MAIL}</a>.`,
  kinds: {
    project: { kicker: 'For industry', title: 'Tell us about your project', extra: 'Company', message: 'What would you like to solve?', subject: 'Deploy with Woza' },
    ventures: { kicker: 'For partners & investors', title: 'Let’s talk new ventures', extra: 'Company or fund', message: 'What do you have in mind?', subject: 'Venture with Woza' },
    cases: { kicker: 'Case studies', title: 'Request more information', extra: 'Company', message: 'Which case or sector interests you?', subject: 'Case studies enquiry' },
    team: { kicker: 'Team', title: 'Join the team', extra: 'Portfolio or LinkedIn', message: 'What would you like to build?', subject: 'Join Woza' },
    general: { kicker: 'Contact', title: 'Write to us', extra: 'Company', message: 'How can we help?', subject: 'Contact from the website' }
  }
};
// Every email link on the page opens it; data-form picks the version, otherwise it is the general one.
const triggers = document.querySelectorAll('a[href^="mailto:"]');
if (!triggers.length || !window.HTMLDialogElement) return;

const arrow = side => `<svg class="draw-arrow arrow-${side}" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path pathLength="1" d="M0 6H12"/><path pathLength="1" d="M12 6 7.5 1.5"/><path pathLength="1" d="M12 6 7.5 10.5"/></svg>`;
const field = (id, control) => `<div class="cf-field cf-field--${id}"><label for="cf-${id}"></label>${control}<p class="cf-error" id="cf-${id}-error" hidden></p></div>`;
const dialog = document.createElement('dialog');
dialog.className = 'cf';
dialog.setAttribute('aria-labelledby', 'cf-title');
dialog.innerHTML = `
<button class="cf-close" type="button" aria-label="${T.close}"><svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M1 1 11 11M11 1 1 11"/></svg></button>
<p class="cf-kicker"></p>
<h2 id="cf-title" tabindex="-1"></h2>
<form novalidate>
  ${field('name', `<input id="cf-name" name="name" type="text" maxlength="${MAX.name}" autocomplete="name">`)}
  ${field('email', `<input id="cf-email" name="email" type="email" maxlength="${MAX.email}" autocomplete="email" autocapitalize="none" spellcheck="false">`)}
  ${field('extra', `<input id="cf-extra" name="extra" type="text" maxlength="${MAX.extra}">`)}
  ${field('message', `<textarea id="cf-message" name="message" rows="3" maxlength="${MAX.message}"></textarea><p class="cf-count" hidden></p>`)}
  <div class="cf-trap" aria-hidden="true"><input name="website" type="text" tabindex="-1" autocomplete="off"></div>
  <p class="cf-fail" role="alert"></p>
  <div class="cf-foot"><button class="arrow-link cf-send" type="submit">${arrow('lead')}<span class="arrow-text">${T.send}</span>${arrow('trail')}</button><p class="cf-privacy">${T.privacy}</p></div>
</form>
<p class="cf-done" hidden></p>
<div class="cf-direct" tabindex="-1"><a href="mailto:${MAIL}">${MAIL}</a><span>EU <a href="tel:+34965023145">+34 965 02 31 45</a></span><span>US <a href="tel:+19296677718">+1 929-667-7718</a></span><address>HQ   BAT - Gran Vía 1, 48001, Bizkaia.<br>SO   Parke Mikeletegi 53, 20009, Gipuzkoa.</address></div>`;
dialog.setAttribute('aria-modal', 'true');
const veil = document.createElement('div');
veil.className = 'cf-veil';
veil.hidden = true;
document.body.append(dialog, veil);
// Not a real modal, so the page can scroll behind; its contents are switched off by hand meanwhile.
let still = [];
const freeze = on => {
  if (on) still = [...document.body.children].filter(el => el !== dialog && el !== veil && !el.inert);
  still.forEach(el => { el.inert = on; });
  veil.hidden = !on;
};

const $ = selector => dialog.querySelector(selector);
const form = $('form'), title = $('h2'), done = $('.cf-done'), fail = $('.cf-fail'), send = $('.cf-send'), sendText = $('.cf-send .arrow-text');
const inputs = Object.fromEntries(['name', 'email', 'extra', 'message'].map(id => [id, $(`#cf-${id}`)]));
let kind = 'project', required = [], opener = null, busy = false;

const setError = (id, show) => {
  const error = $(`#cf-${id}-error`);
  error.hidden = !show;
  error.textContent = show ? T.need[id] : '';
  inputs[id].toggleAttribute('aria-invalid', show);
  if (show) { inputs[id].setAttribute('aria-invalid', 'true'); inputs[id].setAttribute('aria-describedby', error.id); }
  else inputs[id].removeAttribute('aria-describedby');
};
// Characters used, shown once the message is four fifths full.
const count = $('.cf-count');
const showCount = () => {
  const used = inputs.message.value.length;
  count.hidden = used < MAX.message * .8;
  if (used >= MAX.message) count.setAttribute('aria-live', 'polite'); // spoken only at the limit
  else count.removeAttribute('aria-live');
  count.textContent = `${used} / ${MAX.message}`;
};
const isValid = id => {
  const value = inputs[id].value.trim();
  if (value.length > MAX[id]) return false;
  if (id === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  if (id === 'extra' && kind === 'team' && value) return /^\S+\.\S{2,}$/.test(value);
  return !required.includes(id) || value !== '';
};
const open = trigger => {
  kind = trigger.dataset.form || 'general';
  opener = trigger;
  const copy = T.kinds[kind];
  required = kind === 'team' ? ['name', 'email', 'extra'] : ['name', 'email', 'message'];
  $('.cf-kicker').textContent = copy.kicker;
  title.textContent = copy.title;
  const labels = { name: T.name, email: T.email, extra: copy.extra, message: copy.message };
  for (const id in inputs) {
    const label = $(`label[for="cf-${id}"]`);
    label.textContent = labels[id];
    if (!required.includes(id)) label.insertAdjacentHTML('beforeend', ` <span>(${T.optional})</span>`);
    inputs[id].toggleAttribute('required', required.includes(id));
    setError(id, false);
  }
  inputs.extra.autocomplete = kind === 'team' ? 'url' : 'organization';
  inputs.extra.inputMode = kind === 'team' ? 'url' : 'text';
  fail.textContent = '';
  form.hidden = false;
  done.hidden = true;
  dialog.show();
  freeze(true);
  inputs.name.focus({ preventScroll: true });
};
const finish = (heading, html) => {
  form.reset();
  showCount();
  form.hidden = true;
  title.textContent = heading;
  done.innerHTML = html;
  done.hidden = false;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const part of [title, done]) part.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.23,1,.32,1)' });
  }
  title.focus();
};

// "Where are you based?" in the question bar: the panel opens with the form dimmed for a moment, so the offices stand out.
window.wozaOffices = trigger => {
  open(trigger);
  $('.cf-direct').focus({ preventScroll: true });
  const dim = form.animate([{ opacity: 1 }, { opacity: .16, offset: .12 }, { opacity: .16, offset: .85 }, { opacity: 1 }], 5000);
  for (const type of ['pointerdown', 'input', 'close']) dialog.addEventListener(type, () => dim.cancel(), { once: true });
};
triggers.forEach(trigger => trigger.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  open(trigger);
}));
// It slides back out before closing. What has been written stays there for the next time.
const leave = () => {
  if (dialog.classList.contains('is-leaving')) return;
  dialog.classList.add('is-leaving');
  const slide = dialog.getAnimations().filter(animation => animation.transitionProperty === 'transform');
  Promise.allSettled(slide.map(animation => animation.finished)).then(() => {
    dialog.close();
    dialog.classList.remove('is-leaving');
  });
};
$('.cf-close').addEventListener('click', leave);
veil.addEventListener('click', leave);
// Escape closes it. No other key reaches the page's own shortcuts, though the arrows still scroll it.
addEventListener('keydown', event => {
  if (!dialog.open) return;
  if (event.key === 'Escape' && !event.isComposing) { event.preventDefault(); leave(); }
  event.stopPropagation();
}, true);
// The link inside the question bar is hidden by then: go back to the bar itself.
dialog.addEventListener('close', () => { freeze(false); (opener?.offsetParent ? opener : document.getElementById('askBtn'))?.focus({ preventScroll: true }); });
for (const id in inputs) {
  inputs[id].addEventListener('input', () => { if (inputs[id].hasAttribute('aria-invalid') && isValid(id)) setError(id, false); });
}

inputs.message.addEventListener('input', showCount);

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (busy) return;
  const wrong = Object.keys(inputs).filter(id => { const bad = !isValid(id); setError(id, bad); return bad; });
  if (wrong.length) { inputs[wrong[0]].focus(); return; }
  if (form.elements.website.value) { finish(T.okTitle, T.okText); return; }
  const copy = T.kinds[kind];
  const value = id => inputs[id].value.trim();
  if (!ENDPOINT) {
    const lines = [value('message'), '', `${T.name}: ${value('name')}`, `${T.email}: ${value('email')}`];
    if (value('extra')) lines.push(`${copy.extra}: ${value('extra')}`);
    const link = document.createElement('a');
    link.href = `mailto:${MAIL}?subject=${encodeURIComponent(copy.subject)}&body=${encodeURIComponent(lines.join('\r\n').trim())}`;
    dialog.append(link);
    link.click();
    link.remove();
    finish(T.mailTitle, T.mailText);
    return;
  }
  busy = true;
  fail.textContent = '';
  sendText.textContent = T.sending;
  send.setAttribute('aria-disabled', 'true');
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ subject: copy.subject, name: value('name'), email: value('email'), [kind === 'team' ? 'link' : 'company']: value('extra'), message: value('message') })
    });
    if (!response.ok) throw new Error(response.status);
    finish(T.okTitle, T.okText);
  } catch {
    fail.innerHTML = T.fail;
  } finally {
    busy = false;
    sendText.textContent = T.send;
    send.removeAttribute('aria-disabled');
  }
});
})();
