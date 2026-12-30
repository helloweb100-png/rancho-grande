/* ==========================================================================
   RANCHO GRANDE · «BRASA VIVA»
   JS puro (anime.js opcional). Todo degrada a contenido visible y estático.
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- Configuración ---------- */
  // Número de WhatsApp del negocio (lada país + 10 dígitos). Única fuente de verdad.
  const WHATSAPP_NUMBER = "524791521057";

  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const safe = fn => { try { fn(); } catch (e) { if (window.console) console.warn('[rg]', e); } };

  const hasWA = /^\d{10,15}$/.test(WHATSAPP_NUMBER);
  if (!hasWA) root.classList.add('no-wa');
  if (!reduce) root.classList.add('fx');

  const waLink = msg => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;

  /* ---------- Estado global de scroll y puntero ---------- */
  const S = { y: 0, vel: 0, lastY: window.scrollY, vh: window.innerHeight, vw: window.innerWidth };
  const P = { cx: -9999, cy: -9999, nx: 0, ny: 0, sx: 0, sy: 0 };
  const updaters = [];
  const tickers = [];

  /* ---------- Horario en tiempo real (zona CDMX) ---------- */
  function mxNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const g = t => (parts.find(p => p.type === t) || {}).value;
    let h = parseInt(g('hour'), 10); if (h === 24) h = 0;
    const m = parseInt(g('minute'), 10);
    const wd = g('weekday');
    return { h, m, t: h + m / 60, weekend: wd === 'Sat' || wd === 'Sun' };
  }
  function openInfo() {
    const n = mxNow();
    const close = n.weekend ? 18 : 21;
    return { ...n, close, open: n.t >= 7 && n.t < close, closeLabel: n.weekend ? '6:00 pm' : '9:00 pm' };
  }
  function paintStatus() {
    const i = openInfo();
    const pill = $('#pillStatus'), pt = $('#pillText');
    if (pill && pt) { pill.classList.toggle('is-open', i.open); pt.textContent = i.open ? 'Abierto ahora' : 'Abre a las 7:00 am'; }
    const ht = $('#heroToday');
    if (ht) ht.textContent = `Hoy · Abierto de 7:00 am a ${i.closeLabel}`;
    const st = $('#clockState'), sub = $('#clockSub'), needle = $('#needle');
    if (st && sub) {
      st.textContent = i.open ? 'Abierto' : 'Cerrado';
      st.className = i.open ? 'is-open' : 'is-closed';
      sub.textContent = i.open ? `Cierra a las ${i.closeLabel}` : 'Abre a las 7:00 am';
    }
    if (needle) needle.setAttribute('transform', `rotate(${(i.t / 24) * 360} 170 170)`);
  }

  /* ---------- Enlaces de WhatsApp ---------- */
  function wireWA() {
    if (!hasWA) return;
    $$('a[data-wa]').forEach(a => {
      a.href = waLink(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------- Cargador ---------- */
  function loader() {
    const el = $('#loader');
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      if (el) el.classList.add('is-out');
      root.classList.remove('is-loading');
      setTimeout(() => root.classList.add('hero-in'), 250);
      if (el) setTimeout(() => el.classList.add('is-gone'), 1300);
    };
    setTimeout(() => root.classList.add('hero-in'), 2900);
    if (!el || reduce) { finish(); return; }
    const bar = $('#loaderBar'), cnt = $('#loaderCount'), logo = $('#loaderLogo');
    const paint = v => {
      const p = clamp(v / 100);
      if (bar) bar.style.strokeDashoffset = String(565.5 * (1 - p));
      if (cnt) cnt.textContent = String(Math.round(v)).padStart(3, '0');
      if (logo) logo.style.setProperty('--lit', p.toFixed(3));
    };
    const DUR = 1400;
    if (window.anime) {
      const o = { v: 0 };
      window.anime({ targets: o, v: 100, duration: DUR, easing: 'easeInOutQuad', update: () => paint(o.v), complete: finish });
    } else {
      const t0 = performance.now();
      const step = now => {
        const k = clamp((now - t0) / DUR);
        paint(ease(k) * 100);
        if (k < 1) requestAnimationFrame(step); else finish();
      };
      requestAnimationFrame(step);
    }
    setTimeout(finish, 2200); // tope duro
  }

  /* ---------- Letras del H1 y del footer ---------- */
  function splitText() {
    let ci = 0;
    $$('[data-split]').forEach(el => {
      const txt = el.textContent.trim();
      el.textContent = '';
      txt.split(/\s+/).forEach((w, wi, arr) => {
        const word = document.createElement('span'); word.className = 'word';
        Array.from(w).forEach(c => {
          const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; s.style.setProperty('--ci', ci++);
          word.appendChild(s);
        });
        el.appendChild(word);
        if (wi < arr.length - 1) el.appendChild(document.createTextNode(' '));
      });
      el.classList.add('is-split');
    });
    $$('[data-letters]').forEach(el => {
      const txt = el.textContent.trim(); el.textContent = ''; el.setAttribute('aria-label', txt);
      Array.from(txt).forEach((c, i) => {
        if (c === ' ') { el.appendChild(document.createTextNode(' ')); return; }
        const s = document.createElement('span'); s.className = 'l'; s.textContent = c; s.style.setProperty('--li', i); s.setAttribute('aria-hidden', 'true');
        el.appendChild(s);
      });
    });
  }

  /* ---------- Revelado con respaldo por geometría ---------- */
  function reveal() {
    const els = $$('[data-reveal]');
    const show = el => { if (!el.classList.contains('is-in')) el.classList.add('is-in'); };
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(show); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => io.observe(el));
    const geo = () => {
      els.forEach(el => {
        if (el.classList.contains('is-in')) return;
        const r = el.getBoundingClientRect();
        if (r.top < S.vh * .92) show(el);
      });
    };
    updaters.push(geo);
    window.addEventListener('resize', () => requestAnimationFrame(geo), { passive: true });
    setTimeout(geo, 2000);
    setTimeout(geo, 4500);
  }

  /* ---------- Header, menú, progreso, navegación lateral ---------- */
  function chrome() {
    const header = $('#header'), prog = $('#progress'), burger = $('#burger'), menu = $('#menu');
    let lastY = window.scrollY;
    updaters.push(() => {
      const y = S.y;
      const max = Math.max(1, document.documentElement.scrollHeight - S.vh);
      if (prog) prog.style.transform = `scaleX(${clamp(y / max)})`;
      if (header && !root.classList.contains('menu-open')) {
        if (y > lastY + 6 && y > 220) header.classList.add('is-hidden');
        else if (y < lastY - 6 || y < 120) header.classList.remove('is-hidden');
      }
      lastY = y;
    });
    const setMenu = open => {
      root.classList.toggle('menu-open', open);
      if (burger) { burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); }
      if (menu) menu.setAttribute('aria-hidden', String(!open));
    };
    if (burger) burger.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    if (menu) menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', () => { if (S.vw >= 900) setMenu(false); });

    // Navegador de puntos
    const dots = $('#dots');
    const secs = $$('main > section[data-nav]');
    if (dots && secs.length) {
      secs.forEach(s => {
        const a = document.createElement('a');
        a.href = '#' + s.id; a.setAttribute('aria-label', s.dataset.nav);
        a.innerHTML = `<span>${s.dataset.nav}</span>`;
        dots.appendChild(a);
      });
      const links = $$('a', dots);
      updaters.push(() => {
        let cur = 0;
        secs.forEach((s, i) => { if (s.getBoundingClientRect().top < S.vh * .45) cur = i; });
        links.forEach((l, i) => l.classList.toggle('on', i === cur));
      });
    }
    const top = $('#toTop');
    if (top) top.addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  }

  /* ---------- Cursor y botones magnéticos ---------- */
  function cursor() {
    if (!finePointer || reduce) return;
    const c = $('#cursor'); if (!c) return;
    let x = -100, y = -100;
    tickers.push(() => {
      x = lerp(x, P.cx, .18); y = lerp(y, P.cy, .18);
      c.style.transform = `translate(${x}px, ${y}px)`;
    });
    document.addEventListener('pointerover', e => {
      const t = e.target;
      c.classList.toggle('is-card', !!t.closest('.panel:not(.is-open)'));
      c.classList.toggle('is-link', !t.closest('.panel:not(.is-open)') && !!t.closest('a, button, .pill, label'));
    });
    $$('.magnet').forEach(b => {
      b.style.transition = 'translate .35s var(--ease), background .3s, color .3s, border-color .3s, box-shadow .3s';
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        b.style.translate = `${clamp(dx * 16, -8, 8)}px ${clamp(dy * 16, -8, 8)}px`;
      });
      b.addEventListener('pointerleave', () => { b.style.translate = '0 0'; });
    });
  }

  /* ---------- Sistema de brasas (canvas) ---------- */
  class Embers {
    constructor(canvas, opts) {
      this.c = canvas; this.ctx = canvas.getContext('2d');
      this.opts = opts; this.vis = true; this.boost = 1; this.p = [];
      this.sprites = ['255,195,90', '255,160,60', '255,106,31', '255,74,28'].map(col => {
        const s = document.createElement('canvas'); s.width = s.height = 64;
        const g = s.getContext('2d');
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, `rgba(255,255,235,1)`); gr.addColorStop(.25, `rgba(${col},.95)`); gr.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
        return s;
      });
      this.resize();
      if ('IntersectionObserver' in window) new IntersectionObserver(en => { this.vis = en[0].isIntersecting; }, { threshold: 0 }).observe(canvas);
      window.addEventListener('resize', () => this.resize(), { passive: true });
    }
    resize() {
      this.dpr = Math.min(2, window.devicePixelRatio || 1);
      this.w = this.c.clientWidth || 300; this.h = this.c.clientHeight || 300;
      this.c.width = Math.round(this.w * this.dpr); this.c.height = Math.round(this.h * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.n = S.vw < 700 ? this.opts.mobile : this.opts.desktop;
      while (this.p.length > this.n) this.p.pop();
      while (this.p.length < this.n) this.p.push(this.make(true));
    }
    make(init) {
      const max = 300 + Math.random() * 420;
      return {
        x: Math.random() * this.w, y: init ? Math.random() * this.h : this.h + Math.random() * 30,
        r: .8 + Math.random() * 2.4, vy: .35 + Math.random() * 1.0, ph: Math.random() * 6.28, f: .015 + Math.random() * .03,
        amp: .25 + Math.random() * .7, life: init ? Math.random() * max : 0, max, s: (Math.random() * 4) | 0
      };
    }
    step(dtf) {
      if (!this.vis) return;
      const ctx = this.ctx, w = this.w, h = this.h;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      const rect = this.c.getBoundingClientRect();
      const px = P.cx - rect.left, py = P.cy - rect.top;
      const sb = this.boost * (1 + clamp(S.vel * .06, 0, 3));
      for (let i = 0; i < this.p.length; i++) {
        const p = this.p[i];
        p.life += dtf; p.ph += p.f * dtf;
        p.y -= p.vy * dtf * sb;
        p.x += Math.sin(p.ph) * p.amp * dtf;
        const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy;
        if (d2 < 14400 && d2 > 0.01) { const d = Math.sqrt(d2), f = (1 - d / 120) * 2.6 * dtf; p.x += dx / d * f; p.y += dy / d * f; }
        if (p.life > p.max || p.y < -20) { this.p[i] = this.make(false); continue; }
        const a = Math.sin(Math.PI * clamp(p.life / p.max)) * .95;
        const s = p.r * 6;
        ctx.globalAlpha = a;
        ctx.drawImage(this.sprites[p.s], p.x - s / 2, p.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    }
  }
  const embersList = [];
  function embers() {
    if (reduce) return;
    const hero = $('#brasas');
    if (hero && hero.getContext) { const e = new Embers(hero, { desktop: 130, mobile: 60 }); embersList.push(e); }
    const proc = $('#brasasProc');
    if (proc && proc.getContext) { const e = new Embers(proc, { desktop: 50, mobile: 30 }); e.boost = 1; embersList.push(e); safeProc.embers = e; }
    tickers.push(dtf => embersList.forEach(e => e.step(dtf)));
  }
  const safeProc = { embers: null };

  /* ---------- Hero: puntero, medallón, texto gigante ---------- */
  function hero() {
    const medal = $('#medal'), tilt = $('#medalTilt'), big = $('.bigtext__in'), heroEl = $('#inicio');
    if (!heroEl) return;
    updaters.push(() => {
      const s = clamp(S.y / S.vh);
      if (medal) { medal.style.setProperty('--ms', (1 + .25 * s).toFixed(3)); medal.style.setProperty('--mo', clamp(1 - s * 1.15).toFixed(3)); }
    });
    if (reduce) return;
    tickers.push(() => {
      if (S.y > S.vh * 1.2) return;
      P.sx = lerp(P.sx, P.nx, .08); P.sy = lerp(P.sy, P.ny, .08);
      if (tilt && finePointer) tilt.style.transform = `rotateX(${(-P.sy * 10).toFixed(2)}deg) rotateY(${(P.sx * 10).toFixed(2)}deg)`;
      if (big) big.style.transform = `translate3d(${(-P.sx * 16).toFixed(1)}px, ${(S.y * .18 - P.sy * 10).toFixed(1)}px, 0)`;
    });
  }

  /* ---------- Ticker: velocidad con el scroll ---------- */
  function ticker() {
    if (reduce) return;
    let anims = [];
    const grab = () => { anims = $$('.ticker__track').map(t => (t.getAnimations && t.getAnimations()[0]) || null).filter(Boolean); };
    setTimeout(grab, 300);
    let rate = 1;
    tickers.push(() => {
      const target = Math.min(5, 1 + S.vel * .02);
      rate = lerp(rate, target, .08);
      anims.forEach(a => { a.playbackRate = rate; });
    });
  }

  /* ---------- Manifiesto: palabras que se iluminan ---------- */
  function manifest() {
    const sec = $('#rancho'), mt = $('#manifestText');
    if (!sec || !mt) return;
    const words = [];
    const wrap = (node, em) => {
      Array.from(node.childNodes).forEach(ch => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(tok => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span'); s.className = 'w' + (em ? ' w--em' : ''); s.textContent = tok;
            frag.appendChild(s); words.push(s);
          });
          node.replaceChild(frag, ch);
        } else if (ch.nodeName === 'EM') wrap(ch, true);
      });
    };
    wrap(mt, false);
    if (reduce) { words.forEach(w => w.classList.add('on')); return; }
    updaters.push(() => {
      const r = sec.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - S.vh));
      const n = words.length;
      words.forEach((w, i) => w.classList.toggle('on', p * 1.15 > i / n));
    });
  }

  /* ---------- Proceso: los cuatro tiempos ---------- */
  function proceso() {
    const sec = $('#proceso'); if (!sec || reduce) return;
    const steps = $$('.step', sec), dots = $$('#stepsDots li'), marks = $$('[data-mk]', sec), mts = $$('[data-mt]', sec);
    const outer = $('#discOuter'), prog = $('#discProg'), mid = $('#discMid'), hot = $('#discHot'), num = $('#discNum');
    let cur = -1;
    updaters.push(() => {
      const r = sec.getBoundingClientRect();
      if (r.bottom < -100 || r.top > S.vh + 100) return;
      const p = clamp(-r.top / Math.max(1, r.height - S.vh));
      const idx = Math.min(3, Math.floor(p * 4));
      if (idx !== cur) {
        cur = idx;
        steps.forEach((s, i) => { s.classList.toggle('on', i === idx); s.classList.toggle('past', i < idx); });
        dots.forEach((d, i) => d.classList.toggle('on', i === idx));
        marks.forEach((m, i) => m.classList.toggle('on', i <= idx));
        mts.forEach((m, i) => m.classList.toggle('on', i <= idx));
        if (num) num.textContent = '0' + (idx + 1);
      }
      if (outer) outer.setAttribute('transform', `rotate(${(p * 360).toFixed(2)} 210 210)`);
      if (prog) prog.style.strokeDashoffset = String(1068.14 * (1 - p));
      if (mid) mid.setAttribute('opacity', clamp(p * 2).toFixed(3));
      if (hot) hot.setAttribute('opacity', clamp((p - .45) * 2).toFixed(3));
      if (safeProc.embers) safeProc.embers.boost = 1 + p * 3;
    });
  }

  /* ---------- Carta: acordeón de paneles ---------- */
  function carta() {
    const grid = $('#cartaGrid'); if (!grid) return;
    const panels = $$('.panel', grid);
    const open = p => {
      panels.forEach(x => { x.classList.toggle('is-open', x === p); if (x !== p) x.style.transform = ''; });
    };
    panels.forEach(p => {
      p.addEventListener('click', e => { if (!p.classList.contains('is-open') && !e.target.closest('a')) open(p); });
      p.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === p) { e.preventDefault(); open(p); } });
      p.addEventListener('focusin', () => { if (!p.classList.contains('is-open')) open(p); });
      p.addEventListener('pointerenter', () => { if (finePointer && S.vw >= 900 && !p.classList.contains('is-open')) open(p); });
      if (finePointer && !reduce) {
        p.addEventListener('pointermove', e => {
          if (S.vw < 900 || !p.classList.contains('is-open')) return;
          const r = p.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          p.style.transform = `perspective(1000px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
        });
        p.addEventListener('pointerleave', () => { p.style.transform = ''; });
      }
    });
  }

  /* ---------- Zoom fotográfico ---------- */
  function zoom() {
    const sec = $('#plato'); if (!sec || reduce) return;
    const stage = $('#zoomStage'), media = $('#zoomMedia'), img = $('#zoomImg'), wl = $('#zwL'), wr = $('#zwR'), txt = $('#zoomText');
    updaters.push(() => {
      const r = sec.getBoundingClientRect();
      if (r.bottom < -100 || r.top > S.vh + 100) return;
      const p = clamp(-r.top / Math.max(1, r.height - S.vh));
      const e = ease(clamp(p / .6));
      const W = stage.clientWidth, H = stage.clientHeight, mob = W < 900;
      const w0 = mob ? W * .78 : W * .56, h0 = H * (mob ? .46 : .52);
      const ix = (W - w0) / 2 * (1 - e), iy = (H - h0) / 2 * (1 - e), rad = 28 * (1 - e);
      media.style.clipPath = `inset(${iy.toFixed(1)}px ${ix.toFixed(1)}px ${iy.toFixed(1)}px ${ix.toFixed(1)}px round ${rad.toFixed(1)}px)`;
      if (img) { img.style.transform = `scale(${lerp(1.35, 1, e).toFixed(3)})`; img.style.filter = `brightness(${lerp(.7, 1, e).toFixed(3)})`; }
      if (wl) { wl.style.setProperty('--wx', (-35 * e).toFixed(2)); wl.style.setProperty('--wo', clamp(1.6 - e * 1.4).toFixed(2)); }
      if (wr) { wr.style.setProperty('--wx', (35 * e).toFixed(2)); wr.style.setProperty('--wo', clamp(1.6 - e * 1.4).toFixed(2)); }
      if (txt) txt.classList.toggle('on', p > .65);
    });
  }

  /* ---------- Un día en el rancho: scroll horizontal anclado ---------- */
  function dia() {
    const sec = $('#dia'); if (!sec) return;
    const sticky = $('#diaSticky'), track = $('#diaTrack'), dot = $('#tlDot');
    const panels = $$('.dpanel', track);
    let dist = 0, active = false;
    const setup = () => {
      active = !reduce && S.vw >= 900;
      if (active) { dist = Math.max(0, track.scrollWidth - S.vw); sec.style.height = (S.vh + dist) + 'px'; }
      else { sec.style.height = ''; track.style.transform = ''; sticky.style.removeProperty('--p'); }
    };
    setup();
    window.addEventListener('resize', setup, { passive: true });
    window.addEventListener('load', setup);
    updaters.push(() => {
      if (!active) return;
      const r = sec.getBoundingClientRect();
      if (r.bottom < -100 || r.top > S.vh + 100) return;
      const p = clamp(-r.top / Math.max(1, r.height - S.vh));
      track.style.transform = `translate3d(${(-p * dist).toFixed(1)}px,0,0)`;
      sticky.style.setProperty('--p', p.toFixed(4));
      const mid = S.vw / 2;
      panels.forEach(pn => {
        const b = pn.getBoundingClientRect(), c = b.left + b.width / 2;
        pn.classList.toggle('on', Math.abs(c - mid) < b.width * .55);
        pn.style.setProperty('--par', ((c - mid) / S.vw * -12).toFixed(2));
      });
    });
  }

  /* ---------- Moneda 3D ---------- */
  function coin() {
    const el = $('#coin'), wrap = $('#coinWrap'), shadow = $('#coinShadow'), shine = $('.coin__shine');
    if (!el || !wrap || reduce) return;
    for (let i = 0; i < 16; i++) {
      const d = document.createElement('div'); d.className = 'coin__edge';
      d.style.transform = `translateZ(${(-8 + i).toFixed(1)}px)`;
      el.insertBefore(d, el.firstChild);
    }
    let sp = 0, vis = false;
    updaters.push(() => {
      const r = wrap.getBoundingClientRect();
      vis = r.bottom > -50 && r.top < S.vh + 50;
      sp = clamp((S.vh - r.top) / (S.vh + r.height));
    });
    tickers.push(() => {
      if (!vis) return;
      const ang = sp * 540 + performance.now() * .006;
      el.style.transform = `rotateX(8deg) rotateY(${ang.toFixed(2)}deg)`;
      const c = Math.abs(Math.cos(ang * Math.PI / 180));
      if (shadow) shadow.style.setProperty('--ss', (.55 + .45 * c).toFixed(3));
      if (shine) shine.style.setProperty('--shine', (50 + Math.sin(ang * Math.PI / 180) * 60).toFixed(1) + '%');
    });
  }

  /* ---------- Bento ---------- */
  function bento() {
    $$('.bento__item').forEach(it => {
      it.addEventListener('pointermove', e => {
        const r = it.getBoundingClientRect();
        it.style.setProperty('--mx', (e.clientX - r.left) + 'px'); it.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    const big = $('#bigHour'), card = big && big.closest('.bento__item');
    if (!big || !card) return;
    let started = false;
    const run = () => {
      if (started) return; started = true;
      if (reduce) { big.textContent = '07:00'; return; }
      const t0 = performance.now(), D = 1700;
      const step = now => {
        const k = ease(clamp((now - t0) / D)), m = Math.round(k * 420);
        big.textContent = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
        if (k < 1) requestAnimationFrame(step); else big.textContent = '07:00';
      };
      requestAnimationFrame(step);
    };
    updaters.push(() => { if (!started && (card.classList.contains('is-in') || reduce)) run(); });
    new MutationObserver(() => { if (card.classList.contains('is-in')) run(); }).observe(card, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- Reloj de 24 h + pestañas ---------- */
  function clock() {
    const ticks = $('#clockTicks'), arc = $('#clockArc');
    if (ticks) {
      for (let i = 0; i < 24; i++) {
        const a = (i * 15 - 90) * Math.PI / 180, r1 = 146, r2 = i % 6 === 0 ? 156 : 151;
        const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        l.setAttribute('x1', (170 + Math.cos(a) * r1).toFixed(2)); l.setAttribute('y1', (170 + Math.sin(a) * r1).toFixed(2));
        l.setAttribute('x2', (170 + Math.cos(a) * r2).toFixed(2)); l.setAttribute('y2', (170 + Math.sin(a) * r2).toFixed(2));
        l.setAttribute('class', 'clock__tick'); ticks.appendChild(l);
      }
    }
    const tabs = $$('.tab');
    const sel = t => {
      tabs.forEach(x => { const on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; });
      if (arc) arc.style.setProperty('--len', t.dataset.mode === 'lv' ? '58.33' : '45.83');
      const pn = $('#clockPanel'); if (pn) pn.setAttribute('aria-labelledby', t.id);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => sel(t));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; sel(n); n.focus(); }
      });
    });
    paintStatus();
    setInterval(paintStatus, 30000);
  }

  /* ---------- Formulario → WhatsApp ---------- */
  function form() {
    const f = $('#pedido'); if (!f) return;
    const nombre = $('#f-nombre'), err = $('#e-nombre'), out = $('#f-n'), btn = $('#formBtn'), txt = $('#formBtnTxt'), status = $('#formStatus');
    let n = 2;
    const setN = v => { n = clamp(v, 1, 30); out.textContent = String(n); };
    $('#nMenos').addEventListener('click', () => setN(n - 1));
    $('#nMas').addEventListener('click', () => setN(n + 1));
    nombre.addEventListener('input', () => { if (nombre.value.trim()) { err.textContent = ''; nombre.removeAttribute('aria-invalid'); } });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const name = nombre.value.trim();
      if (!name) {
        err.textContent = 'Dinos tu nombre para saludarte como se debe.';
        nombre.setAttribute('aria-invalid', 'true'); nombre.focus(); return;
      }
      if (!hasWA) { status.textContent = 'El WhatsApp del rancho aún no está disponible.'; return; }
      const list = $$('input[name="antojo"]:checked', f).map(i => i.value);
      let antojos = 'ver qué hay en la carta';
      if (list.length === 1) antojos = list[0];
      else if (list.length > 1) antojos = list.slice(0, -1).join(', ') + ' y ' + list[list.length - 1];
      const cuando = $('#f-cuando').value.toLowerCase();
      const extra = $('#f-msg').value.trim();
      const msg = `Hola, soy ${name}. Me gustaría ${antojos} para ${n} persona${n > 1 ? 's' : ''}. Pienso ir ${cuando}.${extra ? ' ' + extra : ''}`;
      window.open(waLink(msg), '_blank', 'noopener');
      btn.classList.add('is-done'); txt.textContent = '¡Abriendo WhatsApp!'; status.textContent = 'Si no se abrió, revisa que tu navegador permita ventanas emergentes.';
      setTimeout(() => { btn.classList.remove('is-done'); txt.textContent = 'Listo, escríbeme por WhatsApp'; }, 3800);
    });
  }

  /* ---------- Brasas CSS del contacto + burbuja de WhatsApp ---------- */
  function extras() {
    const ce = $('#cEmbers');
    if (ce && !reduce) {
      for (let i = 0; i < 22; i++) {
        const s = document.createElement('i');
        s.style.cssText = `--x:${(Math.random() * 100).toFixed(1)}%;--s:${(2 + Math.random() * 4).toFixed(1)}px;--t:${(7 + Math.random() * 8).toFixed(1)}s;--d:${(-Math.random() * 12).toFixed(1)}s;--dx:${(Math.random() * 80 - 40).toFixed(0)}px`;
        ce.appendChild(s);
      }
    }
    const b = $('#waBubble');
    if (b && hasWA) {
      setTimeout(() => { b.classList.add('show'); setTimeout(() => b.classList.remove('show'), 6000); }, 4000);
    }
  }

  /* ---------- Bucle principal ---------- */
  function boot() {
    let ticking = false;
    const run = () => {
      ticking = false;
      S.y = window.scrollY; S.vh = window.innerHeight; S.vw = window.innerWidth;
      updaters.forEach(fn => safe(fn));
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req, { passive: true });
    window.addEventListener('pointermove', e => {
      P.cx = e.clientX; P.cy = e.clientY;
      P.nx = (e.clientX / S.vw - .5) * 2; P.ny = (e.clientY / S.vh - .5) * 2;
    }, { passive: true });
    run();
    setTimeout(run, 2000);
    window.addEventListener('load', () => { run(); setTimeout(run, 400); });

    let last = performance.now();
    const loop = now => {
      requestAnimationFrame(loop);
      if (document.hidden) { last = now; return; }
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const dtf = dt * 60;
      S.vel = lerp(S.vel, Math.abs(window.scrollY - S.lastY), .2); S.lastY = window.scrollY;
      tickers.forEach(fn => safe(() => fn(dtf)));
    };
    requestAnimationFrame(loop);
  }

  /* ---------- Arranque ---------- */
  safe(wireWA);
  safe(splitText);
  safe(loader);
  safe(reveal);
  safe(chrome);
  safe(cursor);
  safe(embers);
  safe(hero);
  safe(ticker);
  safe(manifest);
  safe(proceso);
  safe(carta);
  safe(zoom);
  safe(dia);
  safe(coin);
  safe(bento);
  safe(clock);
  safe(form);
  safe(extras);
  safe(paintStatus);
  safe(boot);
})();
