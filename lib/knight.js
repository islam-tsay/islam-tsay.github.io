/*
 * The Knight — a tiny playable overlay.
 *
 * - Scroll down to launch upward; gravity brings you back down when scrolling stops.
 * - A / D walk, W jump (hold for a higher jump), S fast-fall.
 * - Walk into a project door in the door hall to step inside and open that project.
 * - J swings the nail.
 */
export function initKnight() {
  'use strict';

  const canvas = document.getElementById('knight-canvas');
  if (!canvas) return () => {};
  const cleanups = [];
  const listen = (target, type, fn, opts) => {
    target.addEventListener(type, fn, opts);
    cleanups.push(() => target.removeEventListener(type, fn, opts));
  };
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const SPRITES = {
    idle: { src: '/spritesForHollow/theknightidlepixel.png', fw: 30, fh: 30, frames: 2, fps: 2.2, img: null },
    walk: { src: '/spritesForHollow/theknightwalkingpixel.png', fw: 30, fh: 30, frames: 4, fps: 9, img: null },
    jump: { src: '/spritesForHollow/theknightpixeljump.png', fw: 30, fh: 30, frames: 7, fps: 13, img: null },
    slash: { src: '/spritesForHollow/theknightslashpixel.png', fw: 40, fh: 30, frames: 4, fps: 13, img: null }
  };

  for (const key of Object.keys(SPRITES)) {
    const spec = SPRITES[key];
    const img = new Image();
    img.decoding = 'async';
    img.addEventListener('load', () => { state.ready = true; });
    img.src = spec.src;
    spec.img = img;
  }

  // Physics values are in CSS pixels and seconds.
  const ANCHOR_X = 15;
  const ANCHOR_Y = 26;
  const EDGE_GRACE = 3;
  const LAND_TOL = 7;
  const FLOOR_INSET = 3;

  const MOVE_SPEED = 275;
  const ACCEL = 2500;
  const AIR_ACCEL = 1500;
  const FRICTION = 3000;
  const AIR_DRAG = 520;

  const GRAVITY = 2150;
  const MAX_FALL = 1350;
  const JUMP_V = -790;
  const AIR_JUMP_V = -840;
  const MAX_AIR_JUMPS = 1;
  const AIR_JUMP_FLASH = 0.3;
  const COYOTE = 0.1;
  const JUMP_BUFFER = 0.13;

  const DROP_TIME = 0.24;
  const SLASH_TIME = 0.34;
  const DOOR_ENTER_TIME = 0.34;
  const DOOR_COOLDOWN = 0.65;

  // Scroll lift: strength follows recent scroll speed (px/s) and never passes MAX_LAUNCH.
  const SCROLL_TAU = 0.09;
  const SCROLL_SPEED_CAP = 1700;
  const SCROLL_MIN_SPEED = 50;
  const SCROLL_BASE = 110;
  const SCROLL_GAIN = 0.4;
  const SCROLL_RESPONSE = 21;
  const SCROLL_LIFT_GRAVITY = 0.3;
  const SCROLL_DOWN = 6;
  const MAX_LAUNCH = -950;

  const KEY_ACTIONS = { KeyA: 'left', KeyD: 'right', KeyW: 'jump', KeyS: 'drop', KeyJ: 'slash' };

  const state = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: true,
    ground: 'floor',
    coyote: 0,
    jumpBuffer: 0,
    airJumpsLeft: MAX_AIR_JUMPS,
    jumpCut: false,
    dropTimer: 0,
    slashTimer: 0,
    jumpTime: 0,
    airJumpFlash: 0,
    walkTime: 0,
    idleTime: 0,
    trailTimer: 0,
    lastScrollY: 0,
    scrollEnergy: 0,
    scrollSpeed: 0,
    scrollLifting: false,
    doorEnter: null,
    inDoor: null,
    enterCooldown: 0,
    knightAlpha: 1,
    particles: [],
    keys: new Set(),
    touch: { left: false, right: false, jump: false, drop: false },
    flashEl: null,
    flashTimer: 0,
    vw: 1,
    vh: 1,
    floorY: 1,
    scale: 3,
    dpr: 1,
    ready: false
  };

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const rand = (min, max) => min + Math.random() * (max - min);

  function down(action) {
    if (state.keys.has(action)) return true;
    return action in state.touch ? state.touch[action] : false;
  }

  function isUiBlocking() {
    return document.body.classList.contains('modal-open') || document.body.classList.contains('menu-open');
  }

  function isTypingTarget(target) {
    return target instanceof Element && !!target.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]');
  }

  function clearInputs() {
    state.keys.clear();
    state.touch.left = false;
    state.touch.right = false;
    state.touch.jump = false;
    state.touch.drop = false;
    document.querySelectorAll('.touch-btn.is-pressed').forEach((btn) => btn.classList.remove('is-pressed'));
  }

  /* ----------------------------- Particles ------------------------------ */

  function addParticle(p) {
    if (state.particles.length > 150) state.particles.shift();
    state.particles.push(p);
  }

  function spawnDust(x, y, count, power = 1) {
    for (let i = 0; i < count; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const life = rand(0.28, 0.52);
      addParticle({
        x: x + rand(-10, 10),
        y: y - rand(0, 2),
        vx: dir * rand(28, 120) * power,
        vy: -rand(8, 72) * power,
        gravity: 330,
        life,
        maxLife: life,
        size: Math.round(rand(2, 4)),
        color: '154,224,208'
      });
    }
  }

  function spawnSlashSparks() {
    for (let i = 0; i < 5; i++) {
      const life = rand(0.16, 0.3);
      addParticle({
        x: state.x + state.facing * rand(18, 34),
        y: state.y - rand(22, 62),
        vx: state.facing * rand(60, 180),
        vy: rand(-60, 20),
        gravity: -40,
        life,
        maxLife: life,
        size: Math.round(rand(2, 4)),
        color: '202,246,235'
      });
    }
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) { state.particles.splice(i, 1); continue; }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  /* ----------------------------- Actions -------------------------------- */

  function doJump() {
    state.vy = JUMP_V;
    state.grounded = false;
    state.ground = null;
    state.coyote = 0;
    state.jumpBuffer = 0;
    state.airJumpsLeft = MAX_AIR_JUMPS;
    state.jumpCut = false;
    state.dropTimer = 0;
    state.jumpTime = 0;
    spawnDust(state.x, state.y, 5, 0.7);
  }

  function spawnAirJumpBurst() {
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2 + rand(-0.2, 0.2);
      const speed = rand(75, 155);
      const life = rand(0.32, 0.52);
      addParticle({
        x: state.x + Math.cos(angle) * rand(5, 14),
        y: state.y - 8 - Math.sin(angle) * rand(2, 9),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed * 0.45 + 45,
        gravity: 150,
        life,
        maxLife: life,
        size: Math.round(rand(2, 5)),
        color: '196,247,235'
      });
    }
    const life = 0.4;
    addParticle({ x: state.x, y: state.y - 6, vx: 0, vy: 60, gravity: -20, life, maxLife: life, size: 4, color: '236,255,248' });
  }

  function doAirJump() {
    state.airJumpsLeft = Math.max(0, state.airJumpsLeft - 1);
    state.vy = AIR_JUMP_V;
    state.grounded = false;
    state.ground = null;
    state.coyote = 0;
    state.jumpBuffer = 0;
    // The double jump is always a full jump, even on a quick tap.
    state.jumpCut = true;
    state.dropTimer = 0;
    state.jumpTime = 0;
    state.airJumpFlash = AIR_JUMP_FLASH;
    spawnAirJumpBurst();
  }

  function tryDropThrough() {
    if (!state.grounded || state.ground === 'floor') return;
    state.grounded = false;
    state.ground = null;
    state.dropTimer = DROP_TIME;
    state.coyote = 0;
    state.jumpCut = true;
    state.vy = 70;
    state.y += 2;
    state.vx *= 0.85;
    spawnDust(state.x, state.y, 4, 0.6);
  }

  function triggerSlash() {
    if (state.slashTimer > 0) return;
    state.slashTimer = SLASH_TIME;
    spawnSlashSparks();
  }

  function flashPlatform(el) {
    if (!el) return;
    if (state.flashEl && state.flashEl !== el) {
      state.flashEl.classList.remove('knight-landed');
      clearTimeout(state.flashTimer);
    }
    el.classList.add('knight-landed');
    state.flashEl = el;
    clearTimeout(state.flashTimer);
    state.flashTimer = window.setTimeout(() => {
      el.classList.remove('knight-landed');
      if (state.flashEl === el) state.flashEl = null;
    }, 560);
  }

  /* --------------------------- Door entry ------------------------------- */

  function doorZone(el) {
    const r = el.getBoundingClientRect();
    const visL = Math.max(0, r.left);
    const visR = Math.min(state.vw, r.right);
    const visW = visR - visL;
    if (visW < 24) return null;
    return {
      left: visL + visW * 0.16,
      right: visR - visW * 0.16,
      cx: (visL + visR) / 2
    };
  }

  function findDoorToEnter() {
    if (!state.grounded || state.ground !== 'floor') return null;
    if (!down('left') && !down('right')) return null;
    const nodes = document.querySelectorAll('.door[data-project-id]');
    for (const el of nodes) {
      const r = el.getBoundingClientRect();
      // The door must be standing on the floor near the Knight's feet.
      if (r.width < 40) continue;
      if (r.bottom < state.floorY - 52 || r.bottom > state.floorY + 8) continue;
      const zone = doorZone(el);
      if (!zone) continue;
      if (state.x >= zone.left && state.x <= zone.right) {
        return { el, id: el.dataset.projectId, cx: zone.cx };
      }
    }
    return null;
  }

  function startDoorEnter(target) {
    state.doorEnter = { id: target.id, el: target.el, t: 0, dur: DOOR_ENTER_TIME, cx: target.cx, dir: state.facing || 1, emit: 0 };
    state.vx = 0;
    state.vy = 0;
    state.grounded = true;
    state.ground = 'floor';
    state.y = state.floorY;
    state.coyote = 0;
    state.jumpCut = true;
    state.slashTimer = 0;
    state.dropTimer = 0;
    target.el.classList.add('is-entering');
  }

  function spawnDoorMotes() {
    // Small glowing motes rise as the Knight steps into the doorway.
    for (let i = 0; i < 2; i++) {
      const life = rand(0.3, 0.55);
      addParticle({
        x: state.x + rand(-16, 16),
        y: state.y - rand(10, 74),
        vx: state.facing * rand(-8, 22),
        vy: rand(-46, -8),
        gravity: -18,
        life,
        maxLife: life,
        size: Math.round(rand(2, 4)),
        color: '214,244,255'
      });
    }
  }

  function leaveDoor() {
    const info = state.inDoor || (state.doorEnter ? { id: state.doorEnter.id, el: state.doorEnter.el, dir: state.doorEnter.dir } : null);
    if (!info) return;
    if (info.el) {
      info.el.classList.remove('is-entering');
      const zone = doorZone(info.el);
      if (zone) {
        // Step out toward the middle of the screen. For a door that crosses the
        // screen center, step out on the far side, the way the Knight walked in.
        const crossesCenter = zone.left < state.vw / 2 && zone.right > state.vw / 2;
        const goRight = crossesCenter && info.dir ? info.dir > 0 : (zone.left + zone.right) / 2 < state.vw / 2;
        state.x = clamp(goRight ? zone.right + 30 : zone.left - 30, 20, Math.max(20, state.vw - 20));
      }
    }
    state.doorEnter = null;
    state.inDoor = null;
    state.knightAlpha = 1;
    state.enterCooldown = DOOR_COOLDOWN;
    state.vx = 0;
    state.vy = 0;
    state.grounded = true;
    state.ground = 'floor';
    state.coyote = 0;
    state.y = state.floorY;
    state.lastScrollY = window.scrollY || window.pageYOffset || 0;
  }

  /* ----------------------------- Platforms ------------------------------ */

  function collectPlatforms() {
    const list = [];
    const limit = state.floorY - 8;
    const nodes = document.querySelectorAll('[data-platform]');
    for (const el of nodes) {
      const r = el.getBoundingClientRect();
      if (r.width < 80) continue;
      if (r.top < -2 || r.top > limit || r.bottom <= 0) continue;
      list.push({ el, top: r.top, left: r.left, right: r.right });
    }
    return list;
  }

  function land(el, y) {
    const impact = state.vy;
    state.y = y;
    state.vy = 0;
    state.grounded = true;
    state.ground = el;
    state.dropTimer = 0;
    state.coyote = 0;
    state.airJumpsLeft = MAX_AIR_JUMPS;
    state.jumpCut = false;

    const onPlatform = el !== 'floor';
    if (onPlatform) state.vx *= 0.78;

    if (impact > 360) {
      const count = Math.min(12, Math.round(3 + impact / 220));
      spawnDust(state.x, y, count, onPlatform ? 1 : 0.8);
      if (onPlatform) flashPlatform(el);
    }
  }

  /* ------------------------------ Update -------------------------------- */

  function updateScrollLift(dt, scrollDelta) {
    state.scrollEnergy *= Math.exp(-dt / SCROLL_TAU);

    if (!isUiBlocking() && scrollDelta > 0.5) {
      state.scrollEnergy = Math.min(SCROLL_SPEED_CAP * SCROLL_TAU, state.scrollEnergy + scrollDelta);
    }

    const scrollSpeed = state.scrollEnergy / SCROLL_TAU;
    const active = !isUiBlocking() && scrollSpeed > SCROLL_MIN_SPEED;
    const target = active ? Math.max(MAX_LAUNCH, -(SCROLL_BASE + scrollSpeed * SCROLL_GAIN)) : 0;

    if (active) {
      if (!state.scrollLifting) {
        // A fresh scroll gesture refreshes the double jump.
        state.airJumpsLeft = MAX_AIR_JUMPS;
      }
      if (state.grounded) {
        spawnDust(state.x, state.y, 5, 0.65);
        state.grounded = false;
        state.ground = null;
        state.coyote = 0;
        state.dropTimer = 0;
        state.jumpTime = 0;
      }
      if (state.vy > target) {
        state.vy += (target - state.vy) * (1 - Math.exp(-dt * SCROLL_RESPONSE));
        state.jumpCut = true;
      }
    }

    state.scrollLifting = active;
    state.scrollSpeed = active ? scrollSpeed : 0;
  }

  function update(dt) {
    if (state.jumpBuffer > 0) state.jumpBuffer = Math.max(0, state.jumpBuffer - dt);
    if (state.dropTimer > 0) state.dropTimer = Math.max(0, state.dropTimer - dt);
    if (state.slashTimer > 0) state.slashTimer = Math.max(0, state.slashTimer - dt);
    if (state.airJumpFlash > 0) state.airJumpFlash = Math.max(0, state.airJumpFlash - dt);
    if (state.coyote > 0 && !state.grounded) state.coyote = Math.max(0, state.coyote - dt);
    if (state.enterCooldown > 0) state.enterCooldown = Math.max(0, state.enterCooldown - dt);

    // Stepping into a door: slide into the doorway, fade out, then open the project.
    if (state.doorEnter) {
      const d = state.doorEnter;
      d.t += dt;
      const k = Math.min(1, d.t / d.dur);
      const ease = k * k * (3 - 2 * k);
      state.facing = d.cx >= state.x ? 1 : -1;
      state.x += (d.cx - state.x) * Math.min(1, dt * 12);
      state.knightAlpha = 1 - ease;
      state.walkTime += dt;
      d.emit -= dt;
      if (d.emit <= 0) {
        d.emit = 0.045;
        spawnDoorMotes();
      }
      state.scrollEnergy = 0;
      state.scrollLifting = false;
      state.scrollSpeed = 0;
      state.lastScrollY = window.scrollY || window.pageYOffset || 0;
      if (k >= 1) {
        state.doorEnter = null;
        state.inDoor = { id: d.id, el: d.el, dir: d.dir };
        state.knightAlpha = 0;
        updateParticles(dt);
        window.dispatchEvent(new CustomEvent('knight:enter-door', { detail: { id: d.id } }));
        return;
      }
      updateParticles(dt);
      return;
    }
    if (state.inDoor) {
      state.lastScrollY = window.scrollY || window.pageYOffset || 0;
      updateParticles(dt);
      return;
    }

    // Scroll launches the Knight upward. Lift follows scroll speed and fades when scrolling stops.
    const wasGroundedAtStart = state.grounded;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const scrollDelta = scrollY - state.lastScrollY;
    state.lastScrollY = scrollY;

    updateScrollLift(dt, scrollDelta);

    if (!isUiBlocking() && scrollDelta < -0.5 && !state.grounded) {
      state.vy = Math.min(MAX_FALL, state.vy + (-scrollDelta) * SCROLL_DOWN);
    }

    // Horizontal movement
    const move = (down('right') ? 1 : 0) - (down('left') ? 1 : 0);
    if (move !== 0) {
      state.facing = move;
      if (state.vx * move < 0) {
        state.vx += move * ACCEL * 1.1 * dt;
      } else {
        state.vx += move * (state.grounded ? ACCEL : AIR_ACCEL) * dt;
      }
      state.vx = clamp(state.vx, -MOVE_SPEED, MOVE_SPEED);
    } else {
      const decel = (state.grounded ? FRICTION : AIR_DRAG) * dt;
      if (Math.abs(state.vx) <= decel) state.vx = 0;
      else state.vx -= Math.sign(state.vx) * decel;
    }

    state.x += state.vx * dt;
    if (state.x < 20) { state.x = 20; if (state.vx < 0) state.vx = 0; }
    if (state.x > state.vw - 20) { state.x = state.vw - 20; if (state.vx > 0) state.vx = 0; }

    // Jumping: ground jump first, then one extra jump in mid-air.
    if (state.jumpBuffer > 0) {
      if (state.grounded || state.coyote > 0 || wasGroundedAtStart) doJump();
      else if (state.airJumpsLeft > 0) doAirJump();
    }
    if (!state.jumpCut && state.vy < -260 && !down('jump')) {
      state.vy *= 0.52;
      state.jumpCut = true;
    }

    const platforms = collectPlatforms();

    // Stay on the ground or a door top while support remains
    if (state.grounded) {
      if (state.ground === 'floor') {
        state.y = state.floorY;
        state.vy = 0;
      } else {
        const support = platforms.find((p) => p.el === state.ground);
        if (!support || state.x < support.left - EDGE_GRACE || state.x > support.right + EDGE_GRACE) {
          state.grounded = false;
          state.ground = null;
          state.coyote = COYOTE;
          state.jumpTime = 0;
        } else {
          state.y = support.top;
          state.vy = 0;
        }
      }
    }

    // Airborne physics and one-way landings
    if (!state.grounded) {
      const fastFall = down('drop');
      const gravityScale = fastFall ? 1.7 : (state.scrollLifting ? SCROLL_LIFT_GRAVITY : 1);
      state.vy = Math.min(MAX_FALL, state.vy + GRAVITY * gravityScale * dt);

      const prevY = state.y;
      let nextY = prevY + state.vy * dt;

      // Keep scroll lifts inside the screen instead of flying out the top.
      const ceilingY = Math.max(70, Math.min(110, state.vh * 0.12));
      if (state.scrollLifting && nextY < ceilingY) {
        nextY = ceilingY;
        state.vy = Math.max(0, state.vy);
      }

      let landEl = null;
      let landY = null;

      if (state.vy >= 0 && state.dropTimer <= 0 && !state.scrollLifting) {
        let bestTop = Infinity;
        for (const p of platforms) {
          if (state.x < p.left - EDGE_GRACE || state.x > p.right + EDGE_GRACE) continue;
          if (prevY <= p.top + LAND_TOL && nextY >= p.top - 0.5 && p.top < bestTop) {
            bestTop = p.top;
            landEl = p.el;
          }
        }
        if (bestTop !== Infinity) landY = bestTop;
      }

      if (landY !== null) {
        land(landEl, landY);
      } else if (nextY >= state.floorY) {
        land('floor', state.floorY);
      } else {
        state.y = nextY;
      }
    }

    // Walking into a door on the hall floor steps inside it.
    if (!isUiBlocking() && state.enterCooldown <= 0) {
      const target = findDoorToEnter();
      if (target) {
        startDoorEnter(target);
        updateParticles(dt);
        return;
      }
    }

    // Soul trail while rising
    if (!state.grounded && state.vy < -420) {
      state.trailTimer -= dt;
      if (state.trailTimer <= 0) {
        state.trailTimer = 0.035;
        const life = rand(0.25, 0.45);
        addParticle({
          x: state.x + rand(-11, 11),
          y: state.y - rand(10, 13 * state.scale),
          vx: rand(-14, 14),
          vy: rand(18, 64),
          gravity: -30,
          life,
          maxLife: life,
          size: Math.round(rand(2, 4)),
          color: '134,234,212'
        });
      }
    } else {
      state.trailTimer = 0;
    }

    updateParticles(dt);
  }

  /* ------------------------------- Draw --------------------------------- */

  function drawParticles() {
    for (const p of state.particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = `rgba(${p.color},${(alpha * 0.9).toFixed(3)})`;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
  }

  function drawAura() {
    if (state.grounded || state.vy > -200) return;
    const k = Math.min(1, -state.vy / 1300);
    const cx = state.x;
    const cy = state.y - 13 * state.scale;
    const radius = 16 * state.scale + 20;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, `rgba(123,236,214,${(0.22 * k).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(123,236,214,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawAirJumpRing() {
    if (state.airJumpFlash <= 0) return;
    const progress = 1 - state.airJumpFlash / AIR_JUMP_FLASH;
    const radiusX = (7 + progress * 14) * state.scale;
    const radiusY = radiusX * 0.34;
    const alpha = Math.max(0, 1 - progress);
    ctx.save();
    ctx.strokeStyle = `rgba(181,246,230,${(alpha * 0.9).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.5, 2.2 - progress);
    ctx.beginPath();
    ctx.ellipse(state.x, state.y - 8, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawShadow() {
    if (!state.grounded) return;
    ctx.save();
    ctx.fillStyle = 'rgba(0,4,4,0.48)';
    ctx.beginPath();
    ctx.ellipse(state.x, state.y - 1, 10.5 * state.scale, 2.2 * state.scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawKnight(dt) {
    let spec;
    let frame;

    if (state.slashTimer > 0) {
      spec = SPRITES.slash;
      const progress = 1 - Math.min(1, state.slashTimer / SLASH_TIME);
      frame = Math.min(spec.frames - 1, Math.floor(progress * spec.frames));
    } else if (!state.grounded) {
      spec = SPRITES.jump;
      state.jumpTime += dt;
      const sequence = spec.frames / spec.fps;
      if (state.jumpTime < sequence) {
        frame = Math.min(spec.frames - 1, Math.floor(state.jumpTime * spec.fps));
      } else {
        frame = state.vy < -60 ? 2 : state.vy > 200 ? 5 : 4;
      }
    } else if (state.doorEnter || Math.abs(state.vx) > 26) {
      spec = SPRITES.walk;
      state.walkTime += dt;
      frame = Math.floor(state.walkTime * spec.fps) % spec.frames;
    } else {
      spec = SPRITES.idle;
      state.idleTime += dt;
      frame = Math.floor(state.idleTime * spec.fps) % spec.frames;
    }

    const img = spec.img;
    if (!img || !img.complete || !img.naturalWidth) return;

    let enterScale = 1;
    if (state.doorEnter) {
      enterScale = 1 - 0.3 * Math.min(1, state.doorEnter.t / state.doorEnter.dur);
    }

    ctx.save();
    ctx.translate(Math.floor(state.x), Math.floor(state.y));
    ctx.scale(state.facing * state.scale * enterScale, state.scale * enterScale);
    ctx.drawImage(img, frame * spec.fw, 0, spec.fw, spec.fh, -ANCHOR_X, -ANCHOR_Y, spec.fw, spec.fh);
    ctx.restore();
  }

  function render(dt) {
    ctx.clearRect(0, 0, state.vw, state.vh);
    drawParticles();
    drawAura();
    drawAirJumpRing();
    if (state.knightAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = state.knightAlpha;
      drawShadow();
      drawKnight(dt);
      ctx.restore();
    }
  }

  /* ------------------------------ Resize -------------------------------- */

  function resize() {
    state.vw = Math.max(1, document.documentElement.clientWidth || window.innerWidth);
    state.vh = Math.max(1, window.innerHeight);
    state.floorY = state.vh - FLOOR_INSET;
    state.dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
    state.scale = state.vw < 640 ? 2 : 3;

    canvas.width = Math.round(state.vw * state.dpr);
    canvas.height = Math.round(state.vh * state.dpr);
    canvas.style.width = `${state.vw}px`;
    canvas.style.height = `${state.vh}px`;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    if (state.grounded && state.ground === 'floor') state.y = state.floorY;
    if (state.y > state.floorY) state.y = state.floorY;
    state.x = clamp(state.x, 20, Math.max(20, state.vw - 20));
  }

  /* ------------------------------ Input --------------------------------- */

  listen(window, 'keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const action = KEY_ACTIONS[e.code];
    if (!action) return;
    if (e.repeat) return;
    if (isTypingTarget(e.target) || isUiBlocking()) return;

    state.keys.add(action);
    if (action === 'jump') state.jumpBuffer = JUMP_BUFFER;
    else if (action === 'drop') tryDropThrough();
    else if (action === 'slash') triggerSlash();
  });

  listen(window, 'keyup', (e) => {
    const action = KEY_ACTIONS[e.code];
    if (action) state.keys.delete(action);
  });

  listen(window, 'blur', clearInputs);
  listen(window, 'knight:reset-input', () => {
    clearInputs();
    if (state.doorEnter || state.inDoor) leaveDoor();
  });

  document.querySelectorAll('.touch-btn[data-action]').forEach((btn) => {
    const action = btn.dataset.action;

    const press = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      document.body.classList.add('touch-active');
      btn.classList.add('is-pressed');

      if (action === 'left' || action === 'right' || action === 'jump' || action === 'drop') {
        state.touch[action] = true;
      }
      if (action === 'jump') state.jumpBuffer = JUMP_BUFFER;
      else if (action === 'drop') tryDropThrough();
      else if (action === 'slash') triggerSlash();

      try { btn.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    };

    const release = () => {
      btn.classList.remove('is-pressed');
      if (action === 'left' || action === 'right' || action === 'jump' || action === 'drop') {
        state.touch[action] = false;
      }
    };

    listen(btn, 'pointerdown', press);
    listen(btn, 'pointerup', release);
    listen(btn, 'pointercancel', release);
    listen(btn, 'lostpointercapture', release);
    listen(btn, 'contextmenu', (e) => e.preventDefault());
  });

  listen(window, 'touchstart', () => document.body.classList.add('touch-active'), { once: true, passive: true });

  listen(window, 'resize', resize);
  if (window.visualViewport) listen(window.visualViewport, 'resize', resize);

  /* ------------------------------- Boot --------------------------------- */

  resize();
  if (state.vw >= 1024) state.x = state.vw * 0.76;
  else if (state.vw >= 640) state.x = state.vw * 0.74;
  else state.x = state.vw * 0.42;
  state.y = state.floorY;
  state.lastScrollY = window.scrollY || window.pageYOffset || 0;
  state.idleTime = Math.random() * 2;

  let last = performance.now();
  let rafId = 0;
  let disposed = false;
  function frame(now) {
    if (disposed) return;
    const elapsed = (now - last) / 1000;
    last = now;
    const dt = Math.min(Math.max(elapsed, 0), 0.04);
    if (dt > 0) update(dt);
    render(dt);
    rafId = window.requestAnimationFrame(frame);
  }
  rafId = window.requestAnimationFrame(frame);

  // Small read-only state hook, handy for debugging layout and collisions.
  window.Knight = Object.freeze({
    getState: () => ({
      x: state.x,
      y: state.y,
      vx: state.vx,
      vy: state.vy,
      grounded: state.grounded,
      onPlatform: state.grounded && state.ground !== 'floor',
      groundId: state.grounded && state.ground !== 'floor'
        ? (state.ground && state.ground.dataset ? state.ground.dataset.projectId || null : null)
        : (state.grounded ? 'floor' : null),
      floorY: state.floorY,
      viewportW: state.vw,
      viewportH: state.vh,
      scale: state.scale,
      airJumpsLeft: state.airJumpsLeft,
      scrollSpeed: Math.round(state.scrollSpeed),
      scrollLifting: state.scrollLifting,
      entering: !!state.doorEnter,
      inDoor: !!state.inDoor,
      enterCooldown: +state.enterCooldown.toFixed(2),
      slashActive: state.slashTimer > 0
    })
  });

  return () => {
    disposed = true;
    window.cancelAnimationFrame(rafId);
    cleanups.forEach((fn) => fn());
    clearInputs();
  };
}
