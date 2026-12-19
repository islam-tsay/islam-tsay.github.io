/* Page UI helpers: spores, reveals, header, nav, backdrop and the Knight door bridge. */
export function initUi({ onEnterDoor } = {}) {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cleanups = [];
  const on = (target, type, fn, opts) => {
    target.addEventListener(type, fn, opts);
    cleanups.push(() => target.removeEventListener(type, fn, opts));
  };
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  /* ----------------------------- Spores --------------------------------- */

  function seedSpores() {
    $$('[data-spores]').forEach((container) => {
      const requested = parseInt(container.dataset.spores || '16', 10);
      const count = prefersReduced ? Math.min(6, requested) : requested;
      const fragment = document.createDocumentFragment();

      for (let i = 0; i < count; i++) {
        const spore = document.createElement('span');
        spore.className = 'spore';
        spore.style.setProperty('--x', `${(2 + Math.random() * 96).toFixed(1)}%`);
        spore.style.setProperty('--y', `${(6 + Math.random() * 88).toFixed(1)}%`);
        spore.style.setProperty('--s', `${(2.6 + Math.random() * 3.8).toFixed(1)}px`);
        spore.style.setProperty('--o', (0.32 + Math.random() * 0.52).toFixed(2));
        spore.style.setProperty('--d', `${(7 + Math.random() * 7).toFixed(1)}s`);
        spore.style.setProperty('--delay', `${(-Math.random() * 10).toFixed(1)}s`);
        spore.style.setProperty('--dx', `${(-30 + Math.random() * 60).toFixed(0)}px`);
        spore.style.setProperty('--dy', `${(-42 + Math.random() * 70).toFixed(0)}px`);
        fragment.appendChild(spore);
      }
      container.appendChild(fragment);
    });
  }

  /* ----------------------------- Reveal --------------------------------- */

  function initReveal() {
    const items = $$('.reveal');
    if (!items.length) return;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    items.forEach((el) => observer.observe(el));
    cleanups.push(() => observer.disconnect());
  }

  /* ------------------------- Header and nav ----------------------------- */

  function initHeader() {
    const header = $('#site-header');
    const progress = $('#scroll-progress-bar');

    const update = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      if (header) header.classList.toggle('is-scrolled', y > 24);
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (progress) progress.style.transform = `scaleX(${clamp(y / max, 0, 1).toFixed(4)})`;
    };

    let ticking = false;
    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => { ticking = false; update(); });
    };

    on(window, 'scroll', requestUpdate, { passive: true });
    on(window, 'resize', requestUpdate);
    update();
  }

  function initScrollSpy() {
    const links = $$('.site-nav a[data-nav]');
    if (!links.length || !('IntersectionObserver' in window)) return;

    const sections = links
      .map((link) => document.getElementById(link.dataset.nav))
      .filter(Boolean);
    const hero = $('#top');
    const watched = hero ? [hero, ...sections] : sections;

    const setActive = (id) => {
      links.forEach((link) => link.classList.toggle('is-active', link.dataset.nav === id));
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        setActive(entry.target.id === 'top' ? null : entry.target.id);
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });

    watched.forEach((section) => observer.observe(section));
    cleanups.push(() => observer.disconnect());
  }

  function initMenu() {
    const toggle = $('[data-menu-toggle]');
    const menu = $('[data-menu]');
    if (!toggle || !menu) return;

    const setMenu = (open) => {
      document.body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.setAttribute('aria-hidden', String(!open));

      if (open) {
        window.dispatchEvent(new Event('knight:reset-input'));
        const first = menu.querySelector('a');
        if (first) window.setTimeout(() => first.focus({ preventScroll: true }), 90);
      } else if (document.activeElement && menu.contains(document.activeElement)) {
        toggle.focus({ preventScroll: true });
      }
    };

    on(toggle, 'click', () => {
      setMenu(!document.body.classList.contains('menu-open'));
    });

    $$('[data-menu-link]', menu).forEach((link) => {
      on(link, 'click', () => setMenu(false));
    });

    on(document, 'keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false);
    });

    on(window, 'resize', () => {
      if (window.innerWidth > 860 && document.body.classList.contains('menu-open')) setMenu(false);
    });
  }

  // Links to the door hall scroll so its floor sits at the bottom of the view.
  function initWorkLinks() {
    const work = $('#work');
    if (!work) return;
    const go = (behavior) => {
      const top = work.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      const bottom = top + work.offsetHeight;
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const y = Math.min(max, Math.max(0, bottom - window.innerHeight));
      window.scrollTo({ top: y, behavior: prefersReduced ? 'auto' : behavior });
    };

    on(document, 'click', (e) => {
      const link = e.target instanceof Element ? e.target.closest('a[href="#work"]') : null;
      if (!link) return;
      e.preventDefault();
      go('smooth');
      if (window.history && typeof history.pushState === 'function') history.pushState(null, '', '#work');
    });

    const settle = () => { if (window.location.hash === '#work') go('auto'); };
    window.requestAnimationFrame(settle);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
  }

  /* --------------------------- Page backdrop --------------------------- */

  function initPageBackdrop() {
    const art = $('.page-bg__shaft');
    const floor = $('#work .work__floor');
    if (!art || !floor) return;
    const IMG_W = 1200;
    const IMG_H = 3000;
    const FLOOR_Y = 1390;

    const fit = () => {
      const vw = window.innerWidth;
      const docH = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      const floorTop = floor.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      if (!vw || !docH || !floorTop) return;
      const scale = Math.max(
        vw / IMG_W,
        docH / IMG_H,
        floorTop / FLOOR_Y,
        (docH - floorTop) / (IMG_H - FLOOR_Y)
      );
      const w = IMG_W * scale;
      const h = IMG_H * scale;
      art.style.width = `${w.toFixed(1)}px`;
      art.style.height = `${h.toFixed(1)}px`;
      art.style.left = `${((vw - w) / 2).toFixed(1)}px`;
      art.style.top = `${(floorTop - FLOOR_Y * scale).toFixed(1)}px`;
    };

    let raf = 0;
    const queue = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => { raf = 0; fit(); });
    };
    on(window, 'resize', queue);
    on(window, 'load', queue);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
    let ro = null;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(queue);
      ro.observe(document.body);
    }
    fit();
    cleanups.push(() => {
      if (raf) window.cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
    });
  }

  /* ------------------------------- Boot --------------------------------- */

  seedSpores();
  initHeader();
  initWorkLinks();
  initPageBackdrop();
  initScrollSpy();
  initMenu();
  initReveal();

  const doorHandler = (e) => {
    const id = e.detail && e.detail.id;
    if (id && onEnterDoor) onEnterDoor(id);
  };
  on(window, 'knight:enter-door', doorHandler);

  return () => {
    cleanups.forEach((fn) => {
      try { fn(); } catch (_) { /* ignore */ }
    });
  };
}
