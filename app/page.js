'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { PORTFOLIO_SITE as site, PORTFOLIO_PROJECTS as projects, PORTFOLIO_EXPERIENCE as experience } from '../lib/projects';
import { initUi } from '../lib/ui';
import { initKnight } from '../lib/knight';

const prefersReduced = typeof window !== 'undefined'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const ICON = {
  arrow: <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  external: <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  up: <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 13V3M4 7l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  github: <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" fill="currentColor" /></svg>,
  linkedin: <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3.6 5.8h2.4v7.2H3.6V5.8zm1.2-3.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8zM7.4 5.8h2.3v1c.3-.6 1.1-1.2 2.3-1.2 2.4 0 2.9 1.6 2.9 3.6v3.8h-2.4v-3.4c0-.8 0-1.8-1.1-1.8s-1.3.9-1.3 1.8v3.4H7.4V5.8z" fill="currentColor" /></svg>,
  mail: <svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true"><rect x="2.2" y="4" width="13.6" height="10" rx="1.4" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="m3 5.5 6 4.4 6-4.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
};

function doorMarkupProps(p, position, index) {
  const delay = (index * 0.12).toFixed(2);
  const art = p.door || {};
  return {
    artSrc: art.src || '/assets/media/door-gate.webp',
    artW: Number(art.width) || 914,
    artH: Number(art.height) || 898,
    tall: !!(art.tall && position !== 'center'),
    delay
  };
}

export default function Home() {
  const [activeId, setActiveId] = useState(null);
  const dialogRef = useRef(null);
  const yearRef = useRef(null);

  const openProject = useCallback((id) => {
    setActiveId(id);
  }, []);

  const handleDialogClosed = useCallback(() => {
    document.body.classList.remove('modal-open');
    window.dispatchEvent(new Event('knight:reset-input'));
    setActiveId(null);
  }, []);

  const closeProject = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
    handleDialogClosed();
  }, [handleDialogClosed]);

  /* Boot the DOM helpers and the playable Knight after mount. */
  useEffect(() => {
    document.documentElement.classList.add('js');
    const cleanupUi = initUi({ onEnterDoor: openProject });
    const cleanupKnight = initKnight();
    return () => {
      cleanupKnight();
      cleanupUi();
      document.body.classList.remove('modal-open', 'menu-open');
    };
  }, [openProject]);

  /* Footer year. */
  useEffect(() => {
    if (yearRef.current) yearRef.current.textContent = String(new Date().getFullYear());
  }, []);

  /* The dialog events do not bubble, so listen on the element itself. */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.addEventListener('close', handleDialogClosed);
    dialog.addEventListener('cancel', handleDialogClosed);
    return () => {
      dialog.removeEventListener('close', handleDialogClosed);
      dialog.removeEventListener('cancel', handleDialogClosed);
    };
  }, [handleDialogClosed]);

  /* Open and close the project dialog when the active project changes. */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!activeId) {
      if (dialog.open && typeof dialog.close === 'function') dialog.close();
      return;
    }
    document.body.classList.add('modal-open');
    window.dispatchEvent(new Event('knight:reset-input'));
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    const scroller = document.getElementById('dialog-scroll');
    if (scroller) scroller.scrollTop = 0;

    const active = projects.find((item) => item.id === activeId);
    if (active && active.media && active.media.type === 'video' && !prefersReduced) {
      const video = dialog.querySelector('video');
      if (video) {
        const attempt = video.play();
        if (attempt && typeof attempt.catch === 'function') attempt.catch(() => {});
      }
    }
  }, [activeId]);

  const active = activeId ? projects.find((item) => item.id === activeId) : null;

  /* ----------------------------- Door hall ------------------------------ */

  const center = projects.find((p) => p.featured) || projects[0];
  const sides = projects.filter((p) => p !== center);
  const left = sides[0] || null;
  const right = sides[1] || null;
  const rest = sides.slice(2);
  const doors = [];
  if (left) doors.push({ p: left, pos: 'left' });
  if (center) doors.push({ p: center, pos: 'center' });
  if (right) doors.push({ p: right, pos: 'right' });

  /* ----------------------------- Contact -------------------------------- */

  const contactLinks = [];
  if (site.email) {
    contactLinks.push({ href: `mailto:${site.email}`, label: 'Send an email', cls: 'btn--primary', icon: ICON.mail, external: false });
  }
  if (site.github) {
    contactLinks.push({ href: site.github, label: 'Find me on GitHub', cls: site.email ? 'btn--ghost' : 'btn--primary', icon: ICON.github, external: true });
  }
  if (site.linkedin) {
    contactLinks.push({ href: site.linkedin, label: 'Connect on LinkedIn', cls: 'btn--ghost', icon: ICON.linkedin, external: true });
  }
  contactLinks.push({ href: '#top', label: 'Return to the surface', cls: 'btn--ghost', icon: ICON.up, external: false });

  const handleBits = [];
  if (site.email) handleBits.push(site.email);
  if (site.github) handleBits.push(site.github.replace(/^https?:\/\//, '').replace(/\/$/, ''));

  /* ------------------------------ Dialog -------------------------------- */

  let dialogBody = null;
  if (active) {
    const m = active.media || {};
    const facts = [['Role', active.role], ['Year', active.year], ['Format', active.format]].filter(([, value]) => value);
    const links = (active.links || []).filter((link) => link && link.url && link.label);
    dialogBody = (
      <>
        <div className="project-dialog__media" id="dialog-media">
          {m.type === 'video' ? (
            <video controls muted autoPlay loop playsInline preload="metadata" poster={m.poster || ''} aria-label={m.alt || active.title}>
              {(m.sources || []).map((s) => (
                <source key={s.src} src={s.src} type={s.type || ''} />
              ))}
            </video>
          ) : (
            <img src={m.src || ''} alt={m.alt || active.title} decoding="async" />
          )}
        </div>
        <div className="project-dialog__content">
          <div className="project-card__meta" id="dialog-meta">
            <span className="project-card__num">{active.number || ''}</span>
            <span className="project-card__cat">{active.category || ''}</span>
            {active.sample ? <span className="sample-tag">Sample</span> : null}
          </div>
          <h2 className="project-dialog__title" id="dialog-title">{active.title || ''}</h2>
          <p className="project-dialog__summary" id="dialog-summary">{active.summary || ''}</p>
          <p className="project-dialog__desc" id="dialog-desc">{active.description || ''}</p>
          <dl className="project-dialog__facts" id="dialog-facts">
            {facts.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <div className="project-dialog__highlights" id="dialog-highlights">
            {active.highlights && active.highlights.length ? (
              <>
                <h3>Notes from the build</h3>
                <ul>{active.highlights.map((h, i) => <li key={i}>{h}</li>)}</ul>
              </>
            ) : null}
          </div>
          <ul className="tags" id="dialog-tags" aria-label="Tools used">
            {(active.stack || []).map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
          <div className="project-dialog__links" id="dialog-links">
            {links.map((link) => (
              <a key={link.url + link.label} className={`btn ${link.primary ? 'btn--primary' : 'btn--ghost'}`} href={link.url} target="_blank" rel="noopener">
                {link.label}{ICON.external}
              </a>
            ))}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* One long shaft painting that scrolls with the page */}
      <div className="page-bg" aria-hidden="true"><div className="page-bg__shaft"></div></div>

      <a className="skip-link" href="#work">Skip to work</a>

      {/* Fixed header */}
      <header className="site-header" id="site-header">
        <div className="site-header__inner">
          <a className="brand" href="#top" aria-label="Islam — back to top">
            <img className="brand__sprite" src="/spritesForHollow/theknightpixel.png" width="30" height="30" alt="" />
            <span className="brand__name">ISLAM</span>
          </a>

          <nav className="site-nav" aria-label="Primary">
            <a href="#work" data-nav="work">Work</a>
            <a href="#experience" data-nav="experience">Experience</a>
            <a href="#contact" data-nav="contact">Contact</a>
          </nav>

          <div className="site-header__actions">
            <a className="btn btn--small btn--ghost header-social" href="https://github.com/islam-tsay" target="_blank" rel="noopener">
              {ICON.github}
              GitHub
              {ICON.external}
            </a>
            <a className="btn btn--small btn--ghost header-social" href="https://www.linkedin.com/in/islam-mohammad-b82200309/" target="_blank" rel="noopener">
              {ICON.linkedin}
              LinkedIn
              {ICON.external}
            </a>
            <button className="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu" data-menu-toggle>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
        <div className="scroll-progress" aria-hidden="true"><span id="scroll-progress-bar"></span></div>
      </header>

      {/* Mobile menu */}
      <div className="mobile-menu" id="mobile-menu" aria-hidden="true" data-menu>
        <nav className="mobile-menu__nav" aria-label="Mobile">
          <a href="#work" data-menu-link><span>01</span> Work</a>
          <a href="#experience" data-menu-link><span>02</span> Experience</a>
          <a href="#contact" data-menu-link><span>03</span> Contact</a>
          <a href="https://github.com/islam-tsay" target="_blank" rel="noopener" data-menu-link><span>{ICON.github}</span> GitHub</a>
          <a href="https://www.linkedin.com/in/islam-mohammad-b82200309/" target="_blank" rel="noopener" data-menu-link><span>{ICON.linkedin}</span> LinkedIn</a>
        </nav>
        <p className="mobile-menu__note">Carry a little light with you.</p>
      </div>

      <main id="main">
        {/* Hero */}
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero__veil" aria-hidden="true"></div>
          <div className="spores" data-spores="28" aria-hidden="true"></div>

          <div className="hero__content">
            <p className="hero__eyebrow"><span className="hero__eyebrow-line"></span>The wandering archive<span className="hero__eyebrow-line"></span></p>
            <h1 className="hero__title" id="hero-title">Islam</h1>
            <p className="hero__tagline">I make quiet, careful games <em>for players to explore.</em></p>
            <p className="hero__lead">Game developer and designer, drawn to thoughtful mechanics, playful worlds, and small stories told through pixels. Step inside — and bring the little Knight along.</p>
            <div className="hero__actions">
              <a className="btn btn--primary" href="#work">
                Explore the archive
                <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 3v10M4 9l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </a>
            </div>

            <ul className="hero__facts" aria-label="A few quick facts">
              <li><span className="fact__num">III</span><span className="fact__label">Chapters</span></li>
              <li><span className="fact__num">01</span><span className="fact__label">Playable Knight</span></li>
              <li><span className="fact__num">∞</span><span className="fact__label">Curiosity</span></li>
            </ul>
          </div>

          <div className="hero__scroll" aria-hidden="true">
            <span>Scroll to leap</span>
            <span className="hero__scroll-line"></span>
          </div>
        </section>

        {/* Selected work: the door hall */}
        <section className="section section--work" id="work" aria-labelledby="work-title">
          <div className="work__veil" aria-hidden="true"></div>
          <div className="spores" data-spores="24" aria-hidden="true"></div>

          <div className="section__inner">
            <header className="section-head reveal">
              <div className="section-head__left">
                <p className="chapter"><span className="chapter__num">I</span><span className="chapter__rule"></span><span className="chapter__label">The Crossroads</span></p>
                <h2 className="section-title" id="work-title"> <em>Projects</em></h2>
              </div>
              <div className="section-head__right">
                <p className="ledge-hint">
                  <svg className="ledge-hint__icon" viewBox="0 0 46 32" width="40" height="28" aria-hidden="true">
                    <path d="M6 25h34l-4 5H10l-4-5Z" fill="#5b7a72" />
                    <path d="M6 25h34v3H6z" fill="#90ada2" />
                    <path d="M19 16c0-3 2-5 4-5s4 2 4 5v6c0 2-1.5 3-4 3s-4-1-4-3v-6Z" fill="#070d0c" />
                    <path d="M19 13c-1-3-3-4-5-4M27 13c1-3 3-4 5-4" stroke="#a9e8d9" strokeWidth="1.4" strokeLinecap="round" fill="none" />
                    <rect x="21" y="17" width="1.6" height="3" fill="#a9e8d9" /><rect x="25.4" y="17" width="1.6" height="3" fill="#a9e8d9" />
                  </svg>
                  <span><strong>Try it:</strong> walk the Knight into a door to go inside. Press <kbd>W</kbd> to jump, and press it again in mid-air to double jump.</span>
                </p>
                <div className="door-more" id="door-more">
                  {rest.length ? (
                    <>
                      <p className="door-more__label">More doors in the hall</p>
                      <div className="door-more__list">
                        {rest.map((p) => (
                          <button key={p.id} className="door-more__btn" type="button" data-open-project={p.id} onClick={() => openProject(p.id)}>
                            <span className="door-more__num">{p.number || ''}</span>
                            <span className="door-more__name">{p.title || 'Project'}</span>
                            {ICON.arrow}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
            </header>
          </div>

          <div className="door-hall" id="projects">
            {projects.length ? doors.map(({ p, pos }, i) => {
              const { artSrc, artW, artH, tall, delay } = doorMarkupProps(p, pos, i);
              return (
                <article
                  key={p.id}
                  className={`door-slot door-slot--${pos}${tall ? ' door-slot--tall' : ''} reveal`}
                  style={{ '--reveal-delay': `${delay}s` }}
                >
                  <div className="door__sign" data-open-project={p.id} onClick={() => openProject(p.id)}>
                    <p className="door__meta">
                      <span className="door__num">{p.number || ''}</span>
                      <span className="door__cat" title={p.category || ''}>{p.category || ''}</span>
                      {p.sample ? <span className="sample-tag" title="Sample content — replace it in lib/projects.js">Sample</span> : null}
                    </p>
                    <h3 className="door__title">{p.title || 'Project'}</h3>
                  </div>
                  <button
                    className="door"
                    type="button"
                    data-project-id={p.id}
                    data-open-project={p.id}
                    aria-label={`Open ${p.title || 'Project'} project details`}
                    onClick={() => openProject(p.id)}
                  >
                    <span className="door__light" aria-hidden="true"></span>
                    <img className="door__img" src={artSrc} alt="" width={artW} height={artH} draggable="false" />
                  </button>
                </article>
              );
            }) : (
              <noscript><p className="noscript-note">Please turn on JavaScript to see the project doors.</p></noscript>
            )}
          </div>

          <div className="work__floor" aria-hidden="true"></div>
        </section>

        {/* Interlude */}
        <section className="interlude" aria-label="A note on craft">
          <div className="interlude__inner reveal">
            <svg className="interlude__ornament" viewBox="0 0 180 24" width="180" height="24" aria-hidden="true">
              <path d="M8 12h58M114 12h58M90 4l8 8-8 8-8-8 8-8Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="72" cy="12" r="2.2" fill="currentColor" /><circle cx="108" cy="12" r="2.2" fill="currentColor" />
              <path d="M90 1v3M90 20v3M0 12h4M176 12h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
            <p className="interlude__quote">“Built quietly. <em>Tested in the dark.</em> Shipped into the light.”</p>
            <span className="interlude__byline">— a note to self</span>
          </div>
        </section>

        {/* Work experience */}
        <section className="section section--about" id="experience" aria-labelledby="experience-title">
          <div className="section__inner">
            <header className="section-head reveal">
              <div className="section-head__left">
                <p className="chapter"><span className="chapter__num">II</span><span className="chapter__rule"></span><span className="chapter__label">The Workshop</span></p>
                <h2 className="section-title" id="experience-title">Work <em>experience</em></h2>
              </div>
              <div className="section-head__right">
                <p className="section-intro">Hands-on work behind the scenes: fixing tech, keeping machines running, and helping the people who use them.</p>
              </div>
            </header>

            <div className="about-grid">
              <div className="about-copy experience-list">
                {experience.map((job) => (
                  <article className="experience-card reveal" key={`${job.role}-${job.organization}`}>
                    <div className="experience-card__head">
                      <div>
                        <h3 className="experience-card__role">{job.role}</h3>
                        <p className="experience-card__org">{job.organization}</p>
                      </div>
                      {job.period ? <span className="experience-card__period">{job.period}</span> : null}
                    </div>
                    <p className="experience-card__summary">{job.summary}</p>
                    <ul className="experience-card__points">
                      {job.points.map((point) => <li key={point}>{point}</li>)}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="section section--contact" id="contact" aria-labelledby="contact-title">
          <div className="contact__arch" aria-hidden="true">
            <svg viewBox="0 0 800 800" fill="none" preserveAspectRatio="xMidYMin meet">
              <g stroke="currentColor" strokeWidth="1.4">
                <path d="M400 36C528 140 686 262 686 462v318H114V462C114 262 272 140 400 36Z" />
                <path d="M400 96c102 88 222 196 222 372v312H178V468c0-176 120-284 222-372Z" />
                <path d="M400 172c72 68 144 150 144 322v286H256V494c0-172 72-254 144-322Z" />
                <circle cx="400" cy="380" r="124" />
                <circle cx="400" cy="380" r="98" />
                <path d="M400 222v316M242 380h316" />
                <path d="M400 10l8 16-8 16-8-16 8-16ZM54 470l6 12-6 12-6-12 6-12ZM746 470l6 12-6 12-6-12 6-12Z" fill="currentColor" stroke="none" />
              </g>
            </svg>
          </div>
          <div className="spores" data-spores="16" aria-hidden="true"></div>

          <div className="section__inner contact__inner">
            <p className="chapter chapter--center reveal"><span className="chapter__num">III</span><span className="chapter__rule"></span><span className="chapter__label">The Resting Grounds</span></p>
            <h2 className="contact__title reveal" id="contact-title">Every good story<br />starts <em>with a hello.</em></h2>
            <p className="contact__lead reveal">Have a project in mind, a question, or just want to talk shop? My inbox is open — find me on GitHub or LinkedIn and say hello.</p>
            <div className="contact__links reveal" id="contact-links">
              {contactLinks.map((link) => (
                <a
                  key={link.label}
                  className={`btn ${link.cls}`}
                  href={link.href}
                  {...(link.external ? { target: '_blank', rel: 'noopener' } : {})}
                >
                  {link.label}{link.icon}
                </a>
              ))}
            </div>
            <p className="contact__handle reveal" id="contact-handle">{handleBits.join('  ·  ')}</p>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <a className="brand brand--footer" href="#top" aria-label="Islam — back to top">
            <img className="brand__sprite" src="/spritesForHollow/theknightpixel.png" width="30" height="30" alt="" />
            <span className="brand__name">ISLAM</span>
          </a>
          <p className="site-footer__note">A fan-made portfolio inspired by Hollow Knight. Not affiliated with Team Cherry.</p>
          <p className="site-footer__copy">© <span id="year" ref={yearRef}>2026</span> Islam</p>
        </div>
      </footer>

      {/* Playable Knight layer */}
      <canvas className="knight-canvas" id="knight-canvas" aria-hidden="true"></canvas>

      {/* Desktop controls hint */}
      <aside className="controls-hint" id="controls-hint" aria-label="Knight controls">
        <span className="controls-hint__title"><span className="pulse-dot" aria-hidden="true"></span>The Knight is awake</span>
        <div className="controls-hint__keys">
          <span className="key-group"><kbd>A</kbd><kbd>D</kbd> Walk</span>
          <span className="key-group"><kbd>W</kbd> <kbd>W</kbd> Double jump</span>
          <span className="key-group"><kbd>S</kbd> Drop</span>
          <span className="key-group"><kbd>J</kbd> Slash</span>
          <span className="key-group key-group--scroll"><span className="key-pill">↕</span> Scroll to leap</span>
        </div>
      </aside>

      {/* Touch controls */}
      <div className="touch-controls" id="touch-controls" aria-label="Knight controls">
        <div className="touch-pad">
          <button className="touch-btn" type="button" data-action="left" aria-label="Walk left">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button className="touch-btn" type="button" data-action="right" aria-label="Walk right">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
        <div className="touch-pad touch-pad--right">
          <button className="touch-btn touch-btn--small" type="button" data-action="drop" aria-label="Drop or fall faster">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 4v14M6 12l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button className="touch-btn" type="button" data-action="slash" aria-label="Nail slash">
            <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M5 19 19 5M12 4l1.2 3.3L16.5 8.5l-3.3 1.2L12 13l-1.2-3.3L7.5 8.5l3.3-1.2L12 4ZM5 14l.7 1.8L7.5 16.5l-1.8.7L5 19l-.7-1.8L2.5 16.5l1.8-.7L5 14Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" /></svg>
          </button>
          <button className="touch-btn touch-btn--jump" type="button" data-action="jump" aria-label="Jump or double jump">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>

      {/* Project details dialog */}
      <dialog
        className="project-dialog"
        id="project-dialog"
        aria-labelledby="dialog-title"
        ref={dialogRef}
        onClick={(e) => { if (e.target === dialogRef.current) closeProject(); }}
      >
        <div className="project-dialog__panel">
          <button className="project-dialog__close" type="button" data-dialog-close aria-label="Close project details" onClick={closeProject}>
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
          </button>
          <div className="project-dialog__scroll" id="dialog-scroll">
            {dialogBody}
          </div>
        </div>
      </dialog>
    </>
  );
}
