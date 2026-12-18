/* Portfolio UI: renders projects from projects.js, handles dialog, nav, spores and reveals. */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const projects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
  const site = window.PORTFOLIO_SITE || {};

  const ICON = {
    arrow: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    external: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    up: '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 13V3M4 7l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    github: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" fill="currentColor"/></svg>',
    linkedin: '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3.6 5.8h2.4v7.2H3.6V5.8zm1.2-3.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8zM7.4 5.8h2.3v1c.3-.6 1.1-1.2 2.3-1.2 2.4 0 2.9 1.6 2.9 3.6v3.8h-2.4v-3.4c0-.8 0-1.8-1.1-1.8s-1.3.9-1.3 1.8v3.4H7.4V5.8z" fill="currentColor"/></svg>',
    mail: '<svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true"><rect x="2.2" y="4" width="13.6" height="10" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="m3 5.5 6 4.4 6-4.4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  /* ----------------------------- Projects ------------------------------- */

  const projectsEl = $('#projects');
  const moreEl = $('#door-more');

  function doorMarkup(p, position, index) {
    const id = esc(p.id);
    const title = esc(p.title || 'Project');
    const delay = (index * 0.12).toFixed(2);
    // Each project can bring its own door art. The default is the dark gate.
    const art = p.door || {};
    const artSrc = art.src || 'assets/media/door-gate.webp';
    const artW = Number(art.width) || 914;
    const artH = Number(art.height) || 898;
    const tall = !!(art.tall && position !== 'center');
    const slotClass = `door-slot door-slot--${position}${tall ? ' door-slot--tall' : ''} reveal`;
    const sample = p.sample
      ? '<span class="sample-tag" title="Sample content — replace it in assets/js/projects.js">Sample</span>'
      : '';
    return `
      <article class="${slotClass}" style="--reveal-delay:${delay}s">
        <div class="door__sign" data-open-project="${id}">
          <p class="door__meta">
            <span class="door__num">${esc(p.number || '')}</span>
            <span class="door__cat" title="${esc(p.category || '')}">${esc(p.category || '')}</span>
            ${sample}
          </p>
          <h3 class="door__title">${title}</h3>
        </div>
        <button class="door" type="button" data-project-id="${id}" data-open-project="${id}" aria-label="Open ${title} project details">
          <span class="door__light" aria-hidden="true"></span>
          <img class="door__img" src="${esc(artSrc)}" alt="" width="${artW}" height="${artH}" draggable="false">
        </button>
      </article>`;
  }

  function moreMarkup(p) {
    const id = esc(p.id);
    return `<button class="door-more__btn" type="button" data-open-project="${id}">
      <span class="door-more__num">${esc(p.number || '')}</span>
      <span class="door-more__name">${esc(p.title || 'Project')}</span>
      ${ICON.arrow}
    </button>`;
  }

  function renderProjects() {
    if (!projectsEl) return;
    // Keep the <noscript> note if there are no projects to show.
    if (!projects.length) return;

    // The featured project takes the big center door. The next two take the side doors.
    const center = projects.find((p) => p.featured) || projects[0];
    const sides = projects.filter((p) => p !== center);
    const left = sides[0] || null;
    const right = sides[1] || null;
    const rest = sides.slice(2);

    const doors = [];
    if (left) doors.push({ p: left, pos: 'left' });
    doors.push({ p: center, pos: 'center' });
    if (right) doors.push({ p: right, pos: 'right' });

    projectsEl.innerHTML = doors.map((door, i) => doorMarkup(door.p, door.pos, i)).join('');

    if (moreEl) {
      moreEl.innerHTML = rest.length
        ? `<p class="door-more__label">More doors in the hall</p><div class="door-more__list">${rest.map(moreMarkup).join('')}</div>`
        : '';
      moreEl.addEventListener('click', (e) => {
        const opener = e.target.closest('[data-open-project]');
        if (opener) openProject(opener.dataset.openProject);
      });
    }

    projectsEl.addEventListener('click', (e) => {
      const opener = e.target.closest('[data-open-project]');
      if (opener) openProject(opener.dataset.openProject);
    });
  }

  /* ------------------------------ Dialog -------------------------------- */

  const dialog = $('#project-dialog');

  function openProject(id) {
    const p = projects.find((item) => item.id === id);
    if (!p || !dialog) return;

    const m = p.media || {};
    let mediaHtml = '';
    if (m.type === 'video') {
      const sources = (m.sources || [])
        .map((s) => `<source src="${esc(s.src)}" type="${esc(s.type || '')}">`)
        .join('');
      mediaHtml = `<video controls muted autoplay loop playsinline preload="metadata" poster="${esc(m.poster || '')}" aria-label="${esc(m.alt || p.title)}">${sources}</video>`;
    } else {
      mediaHtml = `<img src="${esc(m.src || '')}" alt="${esc(m.alt || p.title)}" decoding="async">`;
    }

    const mediaEl = $('#dialog-media');
    if (mediaEl) mediaEl.innerHTML = mediaHtml;

    const metaEl = $('#dialog-meta');
    if (metaEl) {
      metaEl.innerHTML = `<span class="project-card__num">${esc(p.number || '')}</span><span class="project-card__cat">${esc(p.category || '')}</span>${p.sample ? '<span class="sample-tag">Sample</span>' : ''}`;
    }
    const setText = (selector, text) => { const el = $(selector); if (el) el.textContent = text || ''; };
    setText('#dialog-title', p.title);
    setText('#dialog-summary', p.summary);
    setText('#dialog-desc', p.description);

    const factsEl = $('#dialog-facts');
    if (factsEl) {
      const facts = [['Role', p.role], ['Year', p.year], ['Format', p.format]];
      factsEl.innerHTML = facts
        .filter(([, value]) => value)
        .map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`)
        .join('');
    }

    const highlightsEl = $('#dialog-highlights');
    if (highlightsEl) {
      highlightsEl.innerHTML = p.highlights && p.highlights.length
        ? `<h3>Notes from the build</h3><ul>${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>`
        : '';
    }

    const tagsEl = $('#dialog-tags');
    if (tagsEl) tagsEl.innerHTML = (p.stack || []).map((tag) => `<li>${esc(tag)}</li>`).join('');

    const linksEl = $('#dialog-links');
    if (linksEl) {
      linksEl.innerHTML = (p.links || [])
        .filter((link) => link && link.url && link.label)
        .map((link) => `<a class="btn ${link.primary ? 'btn--primary' : 'btn--ghost'}" href="${esc(link.url)}" target="_blank" rel="noopener">${esc(link.label)}${ICON.external}</a>`)
        .join('');
    }

    document.body.classList.add('modal-open');
    window.dispatchEvent(new Event('knight:reset-input'));

    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }

    const scroller = $('#dialog-scroll');
    if (scroller) scroller.scrollTop = 0;

    if (m.type === 'video' && !prefersReduced) {
      const video = dialog.querySelector('video');
      if (video) {
        const attempt = video.play();
        if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {});
      }
    }
  }

  function handleDialogClosed() {
    document.body.classList.remove('modal-open');
    const mediaEl = $('#dialog-media');
    if (mediaEl) mediaEl.innerHTML = '';
    window.dispatchEvent(new Event('knight:reset-input'));
  }

  function closeProject() {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else {
      dialog.removeAttribute('open');
      handleDialogClosed();
    }
  }

  function initDialog() {
    if (!dialog) return;
    $$('[data-dialog-close]', dialog).forEach((btn) => btn.addEventListener('click', closeProject));
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeProject();
    });
    dialog.addEventListener('close', handleDialogClosed);
  }

  function initKnightDoors() {
    // The Knight can walk into a project door. That opens the same details window.
    window.addEventListener('knight:enter-door', (e) => {
      const id = e.detail && e.detail.id;
      if (id) openProject(id);
    });
  }

  /* ------------------------------ Contact ------------------------------- */

  function renderContact() {
    const wrap = $('#contact-links');
    if (!wrap) return;

    const links = [];
    if (site.email) {
      links.push({ href: `mailto:${site.email}`, label: 'Send an email', cls: 'btn--primary', icon: ICON.mail, external: false });
    }
    if (site.github) {
      links.push({ href: site.github, label: 'Find me on GitHub', cls: site.email ? 'btn--ghost' : 'btn--primary', icon: ICON.github, external: true });
    }
    if (site.linkedin) {
      links.push({ href: site.linkedin, label: 'Connect on LinkedIn', cls: 'btn--ghost', icon: ICON.linkedin, external: true });
    }
    links.push({ href: '#top', label: 'Return to the surface', cls: 'btn--ghost', icon: ICON.up, external: false });

    wrap.innerHTML = links
      .map((link) => `<a class="btn ${link.cls}" href="${esc(link.href)}"${link.external ? ' target="_blank" rel="noopener"' : ''}>${esc(link.label)}${link.icon}</a>`)
      .join('');

    const handle = $('#contact-handle');
    if (handle) {
      const bits = [];
      if (site.email) bits.push(site.email);
      if (site.github) bits.push(site.github.replace(/^https?:\/\//, '').replace(/\/$/, ''));
      handle.textContent = bits.join('  ·  ');
    }
  }

  /* ----------------------------- Ambience ------------------------------- */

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
  }

  /* ---------------------------- Header and nav -------------------------- */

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

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update();
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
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

    toggle.addEventListener('click', () => {
      setMenu(!document.body.classList.contains('menu-open'));
    });

    $$('[data-menu-link]', menu).forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && document.body.classList.contains('menu-open')) setMenu(false);
    });
  }

  // Links to the door hall scroll so its floor sits at the bottom of the view.
  // The hall fits one screen on most sizes; on short windows this lands on the
  // floor line too, so the Knight can walk straight into a door.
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

    document.addEventListener('click', (e) => {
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

  // One long shaft painting scrolls with the page. Fit it so it always covers
  // the page and the doors' feet rest on the cobbled terrace, a little way in
  // from its back edge, as if the doors stand on the painted stone floor.
  function initPageBackdrop() {
    const art = $('.page-bg__shaft');
    const floor = $('#work .work__floor');
    if (!art || !floor) return;
    const IMG_W = 1200;
    const IMG_H = 3000;
    const FLOOR_Y = 1390; // a short way into the painted terrace, in image pixels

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
    window.addEventListener('resize', queue);
    window.addEventListener('load', queue);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
    if ('ResizeObserver' in window) new ResizeObserver(queue).observe(document.body);
    fit();
  }

  /* ------------------------------- Boot --------------------------------- */

  function init() {
    renderProjects();
    renderContact();
    seedSpores();
    initHeader();
    initWorkLinks();
    initPageBackdrop();
    initScrollSpy();
    initMenu();
    initDialog();
    initKnightDoors();
    initReveal();

    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
