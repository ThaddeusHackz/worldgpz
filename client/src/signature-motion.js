/* Signature motion layer: one canvas scene per product, plus pointer and scroll effects.
   Dependency-free. Never takes pointer events, never hides content by default,
   pauses when the tab is hidden and does nothing under prefers-reduced-motion. */
export function startSignatureMotion(opts = {}) {
  if (typeof window === 'undefined' || window.__sigMotion) return () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  window.__sigMotion = true;

  const { scene = 'orbit', colors = ['#22d3ee', '#6c8cff', '#a78bfa'], light = false,
    only = null, blend = null, strength = 1, reveal = null, tilt = null } = opts;
  const offs = [];
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); offs.push(() => t.removeEventListener(e, f, o)); };
  const make = (css) => {
    const el = document.createElement('div');
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = css;
    document.body.appendChild(el);
    offs.push(() => el.remove());
    return el;
  };

  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = `position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:40;mix-blend-mode:${blend || (light ? 'multiply' : 'screen')}`;
  document.body.appendChild(cv);
  offs.push(() => cv.remove());
  const g = cv.getContext('2d');

  const bar = make(`position:fixed;left:0;top:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);z-index:10000;pointer-events:none;background:linear-gradient(90deg,${colors.join(',')})`);

  let W = 0, H = 0, mx = 0, my = 0, tx = 0, ty = 0, spin = 0, boost = 0, lastY = 0, raf = 0, visible = true, scrolled = 0;
  const size = () => {
    const d = Math.min(window.devicePixelRatio || 1, 1.75);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * d; cv.height = H * d;
    g.setTransform(d, 0, 0, d, 0, 0);
  };
  size();
  on(window, 'resize', size);
  on(window, 'pointermove', (e) => { tx = e.clientX / W - 0.5; ty = e.clientY / H - 0.5; }, { passive: true });
  on(document, 'scroll', (e) => {
    const el = e.target === document ? document.documentElement : e.target;
    const max = el.scrollHeight - el.clientHeight;
    if (max < 200) return;
    boost = Math.min(boost + Math.abs(el.scrollTop - lastY) / 400, 3);
    lastY = el.scrollTop;
    scrolled = el.scrollTop / H;
    bar.style.transform = `scaleX(${el.scrollTop / max})`;
  }, { capture: true, passive: true });

  const line = (a, b, c, alpha, w = 1) => {
    g.globalAlpha = alpha; g.strokeStyle = c; g.lineWidth = w;
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
  };
  const dot = (x, y, r, c, alpha) => {
    g.globalAlpha = alpha; g.fillStyle = c;
    g.beginPath(); g.arc(x, y, Math.max(r, 0.1), 0, 7); g.fill();
  };
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  const scenes = {
    // Many providers, one workspace: nodes orbit a core and send tokens into it.
    orbit(t, a) {
      const cx = W * 0.5 + mx * 60, cy = H * 0.42 + my * 40, R = Math.min(W, H) * 0.6;
      for (let ring = 0; ring < 3; ring++) {
        const rx = R * (0.5 + ring * 0.28), ry = rx * (0.3 + my * 0.18), tiltA = mx * 0.5 + (ring - 1) * 0.28;
        const at = (ang) => {
          const x = Math.cos(ang) * rx, y = Math.sin(ang) * ry;
          return [cx + x * Math.cos(tiltA) - y * Math.sin(tiltA), cy + x * Math.sin(tiltA) + y * Math.cos(tiltA)];
        };
        g.globalAlpha = 0.16 * a; g.strokeStyle = colors[ring % colors.length]; g.lineWidth = 1;
        g.beginPath(); g.ellipse(cx, cy, rx, Math.abs(ry), tiltA, 0, 7); g.stroke();
        for (let n = 0; n < 4; n++) {
          const ang = t * (0.34 - ring * 0.08) * (ring % 2 ? -1 : 1) + n * 1.571 + ring;
          const p = at(ang), depth = 0.6 + 0.4 * Math.sin(ang), c = colors[(n + ring) % colors.length];
          for (let k = 1; k < 14; k++) line(at(ang - (ring % 2 ? -1 : 1) * k * 0.035), at(ang - (ring % 2 ? -1 : 1) * (k - 1) * 0.035), c, (1 - k / 14) * 0.6 * a * depth, 2.5 * depth);
          dot(p[0], p[1], 3 + 4 * depth, c, 0.9 * a * depth);
          const f = (t * 0.55 + rnd(n + ring * 7)) % 1, e = f * f;
          dot(p[0] + (cx - p[0]) * e, p[1] + (cy - p[1]) * e, 2.2, c, (1 - f) * a);
        }
      }
    },
    // A rotating dot globe with great-circle signals and a radar sweep.
    radar(t, a) {
      const cx = W * 0.5 + mx * 50, cy = H * 0.5 + my * 40, R = Math.min(W, H) * 0.42;
      const rot = t * 0.16 + mx * 1.4, pit = 0.35 + my * 0.5;
      const proj = (x, y, z) => {
        const x1 = x * Math.cos(rot) - z * Math.sin(rot), z1 = x * Math.sin(rot) + z * Math.cos(rot);
        const y1 = y * Math.cos(pit) - z1 * Math.sin(pit), z2 = y * Math.sin(pit) + z1 * Math.cos(pit);
        return [cx + x1 * R, cy + y1 * R, z2];
      };
      for (let i = 0; i < 620; i++) {
        const y = 1 - (i / 619) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996;
        const p = proj(Math.cos(th) * r, y, Math.sin(th) * r);
        dot(p[0], p[1], 1.2, colors[0], (p[2] > 0 ? 0.5 : 0.1) * a);
      }
      const unit = (i) => { const y = rnd(i) * 1.6 - 0.8, r = Math.sqrt(1 - y * y), th = rnd(i + 50) * 6.283; return [Math.cos(th) * r, y, Math.sin(th) * r]; };
      for (let k = 0; k < 7; k++) {
        const p = unit(k), q = unit(k + 17), head = (t * 0.28 + k / 7) % 1.4;
        let prev = null;
        for (let s = 0; s <= 40; s++) {
          const f = s / 40;
          if (f > head || f < head - 0.4) { prev = null; continue; }
          const v = [0, 1, 2].map((j) => p[j] * (1 - f) + q[j] * f), len = Math.hypot(...v) || 1, lift = 1 + Math.sin(f * 3.1416) * 0.28;
          const cur = proj(v[0] / len * lift, v[1] / len * lift, v[2] / len * lift);
          if (prev) line(prev, cur, colors[1], (cur[2] > -0.2 ? 0.85 : 0.2) * a, 1.8);
          prev = cur;
        }
        const end = proj(...q), ping = (head - 1) / 0.4;
        if (ping > 0 && ping < 1 && end[2] > 0) { g.globalAlpha = (1 - ping) * a; g.strokeStyle = colors[2]; g.beginPath(); g.arc(end[0], end[1], 4 + ping * 34, 0, 7); g.stroke(); }
      }
      const sw = t * 0.9;
      for (let k = 0; k < 40; k++) line([cx, cy], [cx + Math.cos(sw - k * 0.018) * R * 1.5, cy + Math.sin(sw - k * 0.018) * R * 1.5], colors[0], (1 - k / 40) * 0.11 * a, 3);
      [1.15, 1.5].forEach((m) => { g.globalAlpha = 0.14 * a; g.strokeStyle = colors[0]; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R * m, 0, 7); g.stroke(); });
    },
    // Crops bending in wind that follows the pointer, with drifting seed light.
    field(t, a) {
      const n = Math.round(W / 11);
      for (let i = 0; i < n; i++) {
        const depth = rnd(i), x = (i / n) * W + rnd(i + 9) * 16, h = H * (0.05 + depth * 0.15);
        const wind = Math.sin(t * 1.5 - x * 0.012) * 16 + Math.sin(t * 0.7 + i) * 4 + mx * 70 + boost * 14 * Math.sin(t * 6 + x * 0.02);
        const tipX = x + wind * (0.4 + depth), tipY = H - h, c = colors[i % 2];
        g.globalAlpha = (0.18 + depth * 0.45) * a; g.strokeStyle = c; g.lineWidth = 1 + depth * 1.6;
        g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x, H - h * 0.6, tipX, tipY); g.stroke();
        for (let k = 0; k < 4; k++) {
          const gx = tipX - (tipX - x) * k * 0.09, gy = tipY + k * 8;
          dot(gx + (k % 2 ? 4 : -4), gy, 1.6 + depth * 1.6, colors[2], (0.25 + depth * 0.5) * a);
        }
      }
      for (let i = 0; i < 46; i++) {
        const f = (t * (0.025 + rnd(i) * 0.035) + rnd(i + 3)) % 1;
        const x = rnd(i + 5) * W + Math.sin(t + i) * 30 + mx * 90, y = H - f * H;
        dot(x, y, 1 + rnd(i + 8) * 2.4, colors[2], Math.sin(f * 3.1416) * 0.75 * a);
      }
    },
    // The pilot match move: a recovery, eight passes, a goal.
    pass(t, a) {
      const P = [[0.30, 0.62], [0.38, 0.30], [0.47, 0.55], [0.44, 0.82], [0.60, 0.76], [0.66, 0.46], [0.58, 0.22], [0.76, 0.28], [0.84, 0.52], [0.98, 0.50]];
      const proj = (u, v) => {
        const k = 0.55 + v * 0.45;
        return [W * 0.5 + (u - 0.5) * W * 0.94 * k + mx * 40 * v, H * 0.4 + v * H * 0.56 + my * 30];
      };
      for (let i = 0; i <= 10; i++) line(proj(i / 10, 0), proj(i / 10, 1), colors[2], (i % 5 ? 0.05 : 0.2) * a);
      line(proj(0, 0), proj(1, 0), colors[2], 0.2 * a); line(proj(0, 1), proj(1, 1), colors[2], 0.2 * a);
      const cyc = (t * 1.25) % 11.5, leg = Math.floor(cyc), f = cyc - leg;
      P.slice(0, 9).forEach((p, i) => {
        const q = proj(p[0] + Math.sin(t + i) * 0.008, p[1] + Math.cos(t * 0.8 + i) * 0.012);
        dot(q[0], q[1], 7, colors[0], (leg === i ? 0.85 : 0.3) * a);
        if (leg === i) { g.globalAlpha = (1 - f) * a; g.strokeStyle = colors[0]; g.lineWidth = 2; g.beginPath(); g.arc(q[0], q[1], 7 + f * 26, 0, 7); g.stroke(); }
      });
      for (let i = 0; i < Math.min(leg, 9); i++) line(proj(...P[i]), proj(...P[i + 1]), colors[1], 0.55 * a, 2);
      if (leg < 9) {
        const s = proj(...P[leg]), e = proj(...P[leg + 1]), k = f * f * (3 - 2 * f);
        const b = [s[0] + (e[0] - s[0]) * k, s[1] + (e[1] - s[1]) * k - Math.sin(k * 3.1416) * 40];
        line(s, b, colors[0], 0.7 * a, 2.5);
        dot(b[0], b[1], 8, colors[1], a); dot(b[0], b[1], 4, '#111111', a);
      } else {
        const q = proj(...P[9]), k = (cyc - 9) / 2.5;
        for (let i = 0; i < 70; i++) dot(q[0] + Math.cos(i * 2.4) * k * 320 * rnd(i), q[1] + Math.sin(i * 2.4) * k * 320 * rnd(i) + k * k * 90, 4, colors[i % 3], (1 - k) * a);
      }
    },
  };

  const gate = () => { visible = !only || !!document.querySelector(only); };
  gate();
  const gateTimer = setInterval(gate, 600);
  offs.push(() => clearInterval(gateTimer));

  let last = performance.now();
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    boost *= 0.94; spin += dt * (1 + boost * 2);
    g.clearRect(0, 0, W, H);
    if (!visible) return;
    const alpha = strength * Math.max(0.22, 1 - scrolled * 0.8);
    scenes[scene](spin, alpha);
    g.globalAlpha = 1;
  };
  raf = requestAnimationFrame(frame);
  on(document, 'visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
  offs.push(() => cancelAnimationFrame(raf));

  // Click shockwave.
  on(window, 'pointerdown', (e) => {
    const r = make(`position:fixed;left:${e.clientX - 12}px;top:${e.clientY - 12}px;width:24px;height:24px;border-radius:50%;border:2px solid ${colors[1]};pointer-events:none;z-index:10001`);
    r.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(5)', opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => r.remove();
  }, { passive: true });

  // Scroll reveals through WAAPI, so nothing is ever left hidden.
  if (reveal && 'IntersectionObserver' in window) {
    const seen = new WeakSet();
    const io = new IntersectionObserver((entries) => entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      io.unobserve(e.target);
      e.target.animate([
        { opacity: 0, translate: '0 60px', scale: '0.92', filter: 'blur(10px)' },
        { opacity: 1, translate: '0 0', scale: '1', filter: 'blur(0)' },
      ], { duration: 800, delay: Math.min(i, 8) * 80, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    }), { threshold: 0.08 });
    const scan = () => document.querySelectorAll(reveal).forEach((el) => { if (!seen.has(el)) { seen.add(el); io.observe(el); } });
    scan();
    let queued = 0;
    const mo = new MutationObserver(() => { if (!queued) queued = setTimeout(() => { queued = 0; scan(); }, 200); });
    mo.observe(document.body, { childList: true, subtree: true });
    offs.push(() => { io.disconnect(); mo.disconnect(); clearTimeout(queued); });
  }

  // 3D tilt on cards, using the independent `rotate` property so existing transforms survive.
  if (tilt && window.matchMedia('(pointer: fine)').matches) {
    let cur = null;
    const reset = () => { if (cur) { cur.style.rotate = ''; cur.style.scale = ''; cur = null; } };
    on(document, 'pointermove', (e) => {
      const el = e.target.closest?.(tilt);
      if (el !== cur) reset();
      if (!el) return;
      const b = el.getBoundingClientRect();
      if (b.width > W * 0.7) return;
      cur = el;
      const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      el.style.transition = 'rotate .15s ease-out, scale .25s ease-out';
      el.style.rotate = `${-y} ${x} 0 ${Math.hypot(x, y) * 12}deg`;
      el.style.scale = '1.02';
    }, { passive: true });
    offs.push(reset);
  }

  return () => { offs.forEach((f) => f()); window.__sigMotion = false; };
}
