// Changing language keeps you where you were: the page fades into the other one with the ES / EN
// switch still under the pointer. main.js leaves the note; without it, pages open as usual.
(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let place = null;
  try {
    const note = JSON.parse(sessionStorage.getItem('woza-switch'));
    sessionStorage.removeItem('woza-switch');
    if (note && Date.now() - note.at < 10000) place = note.top;
  } catch (e) {}

  // Only a change of language fades; any other page opens at once.
  window.addEventListener('pageswap', event => { if (!root.hasAttribute('data-switching') || calm.matches) event.viewTransition?.skipTransition(); });
  window.addEventListener('pageshow', () => root.removeAttribute('data-switching')); // also when coming back
  window.addEventListener('pagereveal', event => {
    if (place === null || calm.matches) event.viewTransition?.skipTransition();
    else settle();
  });
  if (place === null) return;

  root.setAttribute('data-switched', '');
  // Wait for the whole page before the first paint, so it never shows its top on the way.
  const whole = document.createElement('link');
  whole.rel = 'expect';
  whole.href = '#page-end';
  whole.blocking = 'render';
  document.head.append(whole);

  let moved = false;
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(type => window.addEventListener(type, () => { moved = true; }, { once: true, passive: true }));
  function settle() {
    const languages = document.querySelector('.language-switch');
    if (moved || !languages) return;
    window.scrollBy({ top: languages.getBoundingClientRect().top - place, behavior: 'instant' });
  }
  document.addEventListener('DOMContentLoaded', settle);
  window.addEventListener('load', settle);
  document.fonts?.ready.then(settle);
})();
