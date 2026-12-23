(() => {
  const root = document.documentElement;
  const button = document.getElementById('theme');

  const links = [...document.querySelectorAll('aside nav > a')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);
  const syncTheme = () => button.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  syncTheme();
  button.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    syncTheme();
    try { localStorage.setItem('woza-theme', root.dataset.theme); } catch (e) {}
    // The dots dim and light up again, from the centre outwards.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) button.querySelectorAll('.dots path').forEach((ring, i) =>
      ring.animate([{ offset: .4, opacity: .1 }], { duration: 320, delay: i * 45, easing: 'ease' }));
  });

  // Travels to a section of this page instead of jumping. Any gesture of the visitor takes over.
  let glide = 0;
  const stopGlide = () => { cancelAnimationFrame(glide); glide = 0; };
  const glideEnded = () => window.dispatchEvent(new Event('woza-glide-end'));
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(type => window.addEventListener(type, () => { if (glide) { stopGlide(); glideEnded(); } }, { passive: true }));
  window.wozaGlide = (hash, arrived) => {
    const target = document.getElementById(hash.slice(1));
    if (!target) return false;
    stopGlide();
    const offset = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
    // Read again on every frame: images that load on the way can move the section.
    const goal = () => Math.max(0, Math.min(target.getBoundingClientRect().top + window.scrollY - offset, root.scrollHeight - root.clientHeight));
    const start = window.scrollY;
    const time = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.min(1200, 500 + Math.abs(goal() - start) * .2);
    let began = 0;
    const step = now => {
      began = began || now;
      const t = time ? Math.min(1, (now - began) / time) : 1;
      const eased = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      window.scrollTo({ top: start + (goal() - start) * eased, behavior: 'instant' });
      if (t < 1) { glide = requestAnimationFrame(step); return; }
      glide = 0;
      glideEnded();
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      if (arrived) arrived();
    };
    if (location.hash !== hash) history.pushState(null, '', hash);
    glide = requestAnimationFrame(step);
    return true;
  };
  // Sections land centred on the screen, clear of the question bar; one that does not fit starts at the top.
  // Set as scroll-margin so the menu, the questions and shared links all agree.
  const dock = document.querySelector('.ask-dock');
  function centreSections() {
    const height = window.innerHeight;
    const top = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const floor = dock ? height - parseFloat(getComputedStyle(dock).bottom) - dock.offsetHeight - 16 : height;
    for (const section of sections) {
      const size = section.offsetHeight;
      const place = Math.max(top, Math.min((height - size) / 2, floor - size));
      section.style.scrollMarginTop = Math.round(place - top) + 'px';
    }
  }
  if (sections.length && dock) {
    centreSections();
    window.addEventListener('resize', centreSections, { passive: true });
    if ('ResizeObserver' in window) {
      const sizes = new ResizeObserver(centreSections);
      sections.forEach(section => sizes.observe(section));
    }
  }

  document.querySelectorAll('.site-sidebar a[href^="#"]').forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (window.wozaGlide(link.hash)) event.preventDefault();
  }));

  // Phones: the sections open over the page from the menu button.
  const menu = document.getElementById('menu');
  if (menu) {
    const narrow = matchMedia('(max-width: 760px)');
    const behind = document.querySelectorAll('main, footer, .ask-dock');
    const setMenu = open => {
      root.toggleAttribute('data-menu-open', open);
      menu.setAttribute('aria-expanded', String(open));
      behind.forEach(part => { part.inert = open; });
    };
    const isOpen = () => root.hasAttribute('data-menu-open');
    menu.addEventListener('click', () => setMenu(!isOpen()));
    // Choosing a section, the logo or the contact button closes it first; then each does its own thing.
    document.querySelectorAll('.site-sidebar a, .contact-btn').forEach(link => link.addEventListener('click', () => { if (isOpen()) setMenu(false); }, true));
    window.addEventListener('keydown', event => { if (event.key === 'Escape' && isOpen()) { setMenu(false); menu.focus(); } });
    narrow.addEventListener('change', () => { if (!narrow.matches) setMenu(false); });
    // The visitor's own time, with the city of their computer's time zone, at the foot of the menu.
    const clock = document.querySelector('.menu-clock');
    if (clock) {
      const time = clock.querySelector('time');
      const format = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
      const zone = format.resolvedOptions().timeZone || '';
      if (zone.includes('/') && !zone.startsWith('Etc/')) clock.querySelector('span').textContent = zone.split('/').pop().replaceAll('_', ' ');
      const tick = () => {
        const now = new Date();
        const part = Object.fromEntries(format.formatToParts(now).map(({ type, value }) => [type, value]));
        time.textContent = `${part.hour}:${part.minute} ${part.dayPeriod}`;
        clock.style.setProperty('--minute', part.minute * 6 + 'deg');
        clock.style.setProperty('--hour', part.hour % 12 * 30 + part.minute / 2 + 'deg');
        setTimeout(tick, 60000 - now % 60000);
      };
      tick();
    }
  }

  let pending = false;
  function mark() {
    pending = false;
    // A section becomes current once it fills the reading area, not only when it reaches the top.
    const threshold = Math.min(window.innerHeight * 0.45, 420);
    if (!sections.length) return;
    const pageScroll = window.scrollY;
    let activeSection = null;
    if (pageScroll > 0) {
      for (const section of sections) {
        if (section.getBoundingClientRect().top < threshold) activeSection = section;
      }
      if (pageScroll + window.innerHeight >= root.scrollHeight - 2) {
        activeSection = sections[sections.length - 1];
      }
    }
    for (const link of links) {
      const active = activeSection !== null && link.hash === '#' + activeSection.id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(mark); } }
  window.addEventListener('scroll', schedule, { passive: true });
  const intro = document.getElementById('woza');
  if (intro) {
    const sidebar = document.querySelector('.site-sidebar');
    // Until the title reaches them, the top-right buttons need no solid patch behind.
    function markTop() { root.toggleAttribute('data-hero-top', window.scrollY < window.innerHeight / 8); }
    window.addEventListener('scroll', markTop, { passive: true });
    // Scroll progress (0 to 1) that slows down into its end, followed with a little inertia:
    // it picks up speed and settles gently instead of copying each step of a mouse wheel.
    function easeOut(t) {
      let u = t; // cubic-bezier(0, 0, .58, 1)
      for (let i = 0; i < 8 && u > 0 && u < 1; i++) u = Math.min(1, Math.max(.0001, u - (1.74 * u * u - .74 * u ** 3 - t) / (3.48 * u - 2.22 * u * u)));
      return 3 * u * u - 2 * u ** 3;
    }
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    function follow(progress, draw) {
      const speed = 14;
      let value = null, pace = 0, last = 0, frame = 0, width = 0;
      function step(now) {
        frame = 0;
        const goal = still.matches ? 1 : easeOut(Math.min(1, Math.max(0, progress())));
        const time = Math.min(.064, (now - last) / 1000);
        last = now;
        if (value === null || still.matches) { value = goal; pace = 0; }
        const gap = value - goal, push = pace + speed * gap, fade = Math.exp(-speed * time);
        value = goal + (gap + push * time) * fade;
        pace = (pace - speed * push * time) * fade;
        const settled = Math.abs(value - goal) < .0004 && Math.abs(pace) < .004;
        if (settled) { value = goal; pace = 0; }
        draw(value);
        if (!settled) frame = requestAnimationFrame(step);
      }
      return {
        move() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); } },
        // Only a new width starts afresh: phones also report a resize when their address bar hides.
        jump() { if (value !== null && window.innerWidth === width) return this.move(); width = window.innerWidth; cancelAnimationFrame(frame); value = null; last = performance.now(); step(last); }
      };
    }
    // The window opens from 90 % (94 % on phones) to full size on its way up to the top of the screen.
    const heroWindow = intro.querySelector('.hero-window');
    const sheet = heroWindow.querySelector('.hero-window-art');
    const drawing = heroWindow.querySelector('.hero-engraving');
    let windowScale = 1, travel = 1, rise = 0;
    const opening = follow(() => window.scrollY / travel, t => {
      const start = window.innerWidth > 760 ? .9 : .94;
      windowScale = start + (1 - start) * t;
      heroWindow.style.setProperty('--window-scale', windowScale.toFixed(4));
      heroWindow.style.setProperty('--drawing-rise', (rise * (1 - t)).toFixed(1) + 'px');
    });
    window.addEventListener('scroll', opening.move, { passive: true });
    function sizeIntro() {
      const box = intro.getBoundingClientRect();
      root.style.setProperty('--intro-offset', box.top + window.scrollY + 'px');
      root.style.setProperty('--glint-end', box.bottom + window.scrollY + 64 + 'px');
      markTop();
      travel = Math.max(1, box.top + window.scrollY + heroWindow.offsetTop - 64);
      rise = Math.max(0, (sheet.clientHeight - drawing.offsetHeight) / 2 - 16);
      opening.jump();
      schedule();
    }
    window.addEventListener('resize', sizeIntro, { passive: true });
    if ('ResizeObserver' in window) {
      const sizes = new ResizeObserver(sizeIntro);
      sizes.observe(sidebar);
      sizes.observe(intro);
    }
    sizeIntro();
    const glint = document.querySelector('.hero-glint');
    const engraving = intro.querySelector('.hero-engraving img');
    const pixels = intro.querySelector('.hero-pixels');
    const canvas = pixels.querySelector('canvas');
    const pixelContext = canvas.getContext('2d');

    function positionGlint(layer, rect, event, scale = 1) {
      layer.style.setProperty('--glint-x', (event.clientX - rect.left) / scale + 'px');
      layer.style.setProperty('--glint-y', (event.clientY - rect.top) / scale + 'px');
    }

    function paintEngraving() {
      const cellSize = 5;
      const columns = Math.max(1, Math.round(engraving.offsetWidth / cellSize));
      const rows = Math.max(1, Math.round(engraving.offsetHeight / cellSize));
      if (canvas.width === columns && canvas.height === rows) return;
      canvas.width = columns;
      canvas.height = rows;
      pixelContext.imageSmoothingQuality = 'high';
      pixelContext.drawImage(engraving, 0, 0, columns, rows);
      pixelContext.drawImage(engraving, 0, 0, columns, rows);
    }

    function revealGlint(event) {
      if (event.pointerType === 'touch') return;
      const area = glint.getBoundingClientRect();
      if (event.clientY > area.bottom || event.target.closest?.('.cf, .cf-veil')) return hideGlint();
      positionGlint(glint, area, event);
      glint.setAttribute('data-on', '');

      const rect = engraving.getBoundingClientRect();
      const overEngraving = event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom;
      const canReveal = overEngraving && Boolean(pixelContext && engraving.naturalWidth);
      if (canReveal) {
        paintEngraving();
        positionGlint(pixels, rect, event, windowScale);
      }
      intro.toggleAttribute('data-pixels', canReveal);
    }

    function hideGlint() {
      glint.removeAttribute('data-on');
      intro.removeAttribute('data-pixels');
    }

    // The dots cover the whole screen, not just this column, so the pointer is followed everywhere.
    window.addEventListener('pointermove', revealGlint, { passive: true });
    root.addEventListener('pointerleave', hideGlint);
  } else {
    window.addEventListener('resize', schedule, { passive: true });
  }

  // Research stage bars fill from the left each time the table comes into view.
  const stageBars = [...document.querySelectorAll('.research-stage-bar')];
  if (stageBars.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const reveal = new IntersectionObserver(entries => {
      entries.filter(entry => entry.isIntersecting).forEach((entry, order) => {
        entry.target.style.setProperty('--reveal-delay', order * 80 + 'ms');
        entry.target.classList.add('is-revealed');
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    // Empty them again only once the whole table is off screen, so the reset is never seen.
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stageBars.forEach(bar => bar.classList.remove('is-revealed', 'is-refilling'));
    }).observe(stageBars[0].closest('table'));
    stageBars.forEach(bar => {
      bar.classList.add('will-reveal');
      reveal.observe(bar);
      // Only the row under the pointer refills its bar; leaving it restores the full bar.
      const row = bar.closest('tr');
      row.addEventListener('pointerleave', () => bar.classList.remove('is-refilling'));
      row.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') bar.classList.add('is-refilling');
      });
      bar.addEventListener('animationend', () => bar.classList.remove('is-refilling'));
    });
  }

  // Team: on reaching the section, once, the people settle into place, photo and name together: left to right, row after row.
  const people = document.querySelector('#team .people-grid');
  if (people && 'IntersectionObserver' in window && people.animate && !root.hasAttribute('data-switched') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const members = [...people.children];
    let reached = false;
    const settle = () => {
      if (!reached || glide || !members.length) return; // from the menu, wait until the page stops
      const columns = getComputedStyle(people).gridTemplateColumns.split(' ').length;
      members.splice(0).forEach((member, index) => {
        member.classList.remove('will-arrive');
        member.animate([
          { transform: 'translateY(24px)', opacity: 0 },
          { transform: 'none', opacity: 1 }
        ], { duration: 700, delay: index % columns * 40 + Math.floor(index / columns) * 80, easing: 'cubic-bezier(.22,.8,.24,1)', fill: 'backwards' });
      });
    };
    members.forEach(member => member.classList.add('will-arrive'));
    // Reached: the first row is well inside the screen, clear of the question bar.
    new IntersectionObserver(([entry]) => {
      reached = entry.isIntersecting;
      settle();
    }, { rootMargin: '0px 0px -40% 0px' }).observe(people);
    window.addEventListener('woza-glide-end', settle);
  }

  // Footer: its columns settle into place, all at once, in a third of a second.
  const footerGrid = document.querySelector('.footer-grid');
  if (footerGrid && 'IntersectionObserver' in window && footerGrid.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const open = () => {
      footerGrid.classList.remove('is-gathered');
      [...footerGrid.children].forEach(column => column.animate([
        { transform: 'translateY(4px)', opacity: 0 },
        { transform: 'none', opacity: 1 }
      ], { duration: 350, easing: 'cubic-bezier(.2,.7,.2,1)' }));
    };
    if (!root.hasAttribute('data-switched')) footerGrid.classList.add('is-gathered'); // already in place after a change of language
    new IntersectionObserver(([entry]) => {
      const gathered = footerGrid.classList.contains('is-gathered');
      if (gathered && entry.intersectionRatio >= .5) open();
      // Ready to play again only once it is completely off screen.
      else if (!gathered && !entry.isIntersecting) footerGrid.classList.add('is-gathered');
    }, { threshold: [0, .5] }).observe(footerGrid);
  }

  const policyIndex = document.querySelector('.policy-index');
  if (policyIndex) {
    const narrow = matchMedia('(max-width: 760px)');
    const syncIndex = () => { policyIndex.open = !narrow.matches; };
    syncIndex();
    narrow.addEventListener('change', syncIndex);
    policyIndex.addEventListener('click', event => {
      if (narrow.matches && event.target.closest('nav a')) policyIndex.open = false;
    });
  }

  const languageLinks = [...document.querySelectorAll('body:not(.not-found) .language-switch a:not([aria-current])')];
  languageLinks.forEach(link => link.addEventListener('click', event => {
    try { localStorage.setItem('woza-language', link.hreflang); } catch (e) {}
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // The other page opens at this same point (switch.js).
    try { sessionStorage.setItem('woza-switch', JSON.stringify({ top: link.closest('.language-switch').getBoundingClientRect().top, at: Date.now() })); } catch (e) {}
    root.setAttribute('data-switching', '');
    // Browsers that cannot fade between pages: this one fades out and the next one fades in.
    if (!('onpagereveal' in window) && root.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      event.preventDefault();
      const go = () => window.location.assign(link.href);
      document.body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease', fill: 'forwards' }).finished.then(go, go);
    }
  }));
  schedule();
})();
