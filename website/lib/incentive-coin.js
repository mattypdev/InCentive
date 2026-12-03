// incentive-coin.js — interactive 3D dotted coin. No dependencies.
// Usage: const destroy = mountIncentiveCoin(element, options); ... destroy();
// The element needs a real size (e.g. width:100%; max-width:460px; aspect-ratio:1/1).

export function mountIncentiveCoin(el, opts = {}) {
  const INK  = opts.ink  || '#1e293b';
  const FACE = opts.face || '#f59e0b';
  const FONT = opts.font || 'Outfit, "Arial Black", sans-serif';
  const SPIN    = opts.spinSpeed ?? 0.00022;
  const RM      = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FLIP_MS = 1400;

  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.style.touchAction = 'pan-y';
  el.style.cursor = 'grab';
  if (!el.hasAttribute('tabindex'))   el.tabIndex = 0;
  if (!el.hasAttribute('role'))       el.setAttribute('role', 'button');
  if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', 'Flip the coin');

  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  Object.assign(cv.style, {
    position: 'absolute', left: '-15%', top: '-34%',
    width: '130%', height: '160%', pointerEvents: 'none',
  });
  el.appendChild(cv);
  const ctx = cv.getContext('2d');

  const sprite = c => {
    const s = document.createElement('canvas'); s.width = s.height = 32;
    const o = s.getContext('2d'); o.fillStyle = c; o.beginPath();
    o.arc(16, 16, 15, 0, 6.283); o.fill(); return s;
  };
  const SPR = [sprite(FACE), sprite(INK)];

  const F = 240, TH = 0.12, ST = 4.4;
  const P = [];

  const drawFace = o => {
    o.clearRect(0, 0, F, F);
    o.fillStyle = FACE; o.beginPath(); o.arc(120, 120, 118, 0, 6.283); o.fill();
    o.strokeStyle = o.fillStyle = INK;
    o.lineWidth = 8; o.beginPath(); o.arc(120, 120, 113, 0, 6.283); o.stroke();
    o.lineWidth = 4; o.beginPath(); o.arc(120, 120, 98,  0, 6.283); o.stroke();
    o.textAlign = 'center'; o.textBaseline = 'middle'; o.lineJoin = 'round';
    o.font = `800 150px ${FONT}`; o.lineWidth = 3;
    o.strokeText('$', 120, 124); o.fillText('$', 120, 124);
  };

  const build = () => {
    P.length = 0;
    const oc = document.createElement('canvas'); oc.width = oc.height = F;
    const o  = oc.getContext('2d', { willReadFrequently: true });
    drawFace(o);
    const px = o.getImageData(0, 0, F, F).data;
    for (const side of [-1, 1]) {
      for (let v = ST / 2, row = 0; v < F; v += ST * 0.866, row++) {
        for (let u = (row % 2) * ST / 2 + ST / 2; u < F; u += ST) {
          const i = ((v | 0) * F + (u | 0)) * 4;
          if (px[i + 3] < 140) continue;
          let x = (u - 120) / 118; const y = -(v - 120) / 118;
          if (side > 0) x = -x;
          const dark = px[i] < 120;
          P.push({ x, y, z: side * TH, nx: 0, ny: 0, nz: side, c: dark ? 1 : 0, r: dark ? 1.15 : 1, e: 0 });
        }
      }
    }
    const N = 150, R = 5;
    for (let r = 0; r < R; r++) for (let j = 0; j < N; j++) {
      const a = (j + (r % 2) * 0.5) / N * 6.283, c = Math.cos(a), s = Math.sin(a);
      P.push({ x: c, y: s, z: -TH + r * 2 * TH / (R - 1), nx: c, ny: s, nz: 0, c: 1, r: 1.1, e: 1 });
    }
    Z  = new Float32Array(P.length); SX = new Float32Array(P.length); SY = new Float32Array(P.length);
    A  = new Float32Array(P.length); OX = new Float32Array(P.length); OY = new Float32Array(P.length);
    I  = Array.from(P, (_, i) => i);
  };

  let Z, SX, SY, A, OX, OY, I = [];

  const Rx  = a => { const c = Math.cos(a), s = Math.sin(a); return [1,0,0, 0,c,-s, 0,s,c]; };
  const Ry  = a => { const c = Math.cos(a), s = Math.sin(a); return [c,0,s, 0,1,0, -s,0,c]; };
  const mul = (A, B) => {
    const C = [];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        C[i*3+j] = A[i*3]*B[j] + A[i*3+1]*B[3+j] + A[i*3+2]*B[6+j];
    return C;
  };

  const s   = { yaw: -0.5, vel: 0, toss: -1, drag: false, down: false, on: true, W: 0, H: 0, box: 0 };
  let mx = -9999, my = -9999, px0 = 0, pt0 = 0, sx0 = 0, raf = 0, last = performance.now(), dead = false;

  const size = () => {
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    s.W = r.width; s.H = r.height; s.box = el.getBoundingClientRect().width;
    cv.width  = Math.max(1, s.W * d);
    cv.height = Math.max(1, s.H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  const ro = new ResizeObserver(size); ro.observe(el);
  const io = new IntersectionObserver(e => { s.on = e[0].isIntersecting; }); io.observe(el);

  const pose = t => {
    let h = 0, fa = 0;
    const T = 1100, ph = s.toss >= 0 ? t - s.toss : 1e9;
    if (ph < T) {
      const u = ph / T;
      h  = 4 * u * (1 - u) * 0.85;
      fa = (1 - Math.pow(1 - u, 2)) * 6.283 * 2;
    } else if (ph < T + 260) {
      const u = (ph - T) / 260;
      h = Math.sin(u * Math.PI) * 0.07;
    }
    return { m: mul(Rx(-0.16 + fa), Ry(s.yaw)), ty: h, air: ph < T + 300 };
  };

  const frame = now => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(50, now - last); last = now;
    if (!s.on || !P.length || !s.W) return;
    if (!s.drag) {
      s.yaw += (RM ? 0 : SPIN) * dt + s.vel * dt;
      s.vel *= Math.pow(0.94, dt / 16);
    }
    const { m, ty, air } = pose(now);
    const S = s.box / 2.6, cx = s.W / 2, cy = s.H / 2;

    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      const x = m[0]*p.x + m[1]*p.y + m[2]*p.z;
      const y = m[3]*p.x + m[4]*p.y + m[5]*p.z;
      const z = m[6]*p.x + m[7]*p.y + m[8]*p.z;
      const face = -(m[6]*p.nx + m[7]*p.ny + m[8]*p.nz);
      A[i]  = p.e
        ? Math.max(0, Math.min(1, (face + 0.45) / 0.5))
        : Math.max(0, Math.min(1, (face + 0.08) / 0.22));
      const per = 4 / (4 + z);
      SX[i] = cx + x * S * per;
      SY[i] = cy - (y + ty) * S * per;
      Z[i]  = z;
    }
    I.sort((a, b) => Z[b] - Z[a]);

    const RR = Math.max(60, S * 0.45), push = RR * 0.32, ease = Math.min(1, dt * 0.012);
    for (let i = 0; i < P.length; i++) {
      let tx = 0, tyy = 0;
      if (!s.drag && !RM) {
        const dx = SX[i] - mx, dy = SY[i] - my, d2 = dx*dx + dy*dy;
        if (d2 < RR*RR && d2 > 0.01) {
          const d = Math.sqrt(d2), f = (RR - d) / RR;
          tx  = dx / d * f * f * push;
          tyy = dy / d * f * f * push;
        }
      }
      OX[i] += (tx  - OX[i]) * ease;
      OY[i] += (tyy - OY[i]) * ease;
    }

    ctx.clearRect(0, 0, s.W, s.H);
    if (air) {
      ctx.globalAlpha = 0.12; ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(cx, cy + S * 1.15, S * 0.8, S * 0.09, 0, 0, 6.283);
      ctx.fill();
    }
    const bs = S / 125;
    for (const i of I) {
      const a = A[i]; if (a <= 0.01) continue;
      const p = P[i], r = Math.max(0.7, 2 * p.r * bs * (4 / (4 + Z[i])));
      ctx.globalAlpha = a;
      ctx.drawImage(SPR[p.c], SX[i] + OX[i] - r, SY[i] + OY[i] - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
  };

  const flip    = ()  => {
    if (s.toss >= 0 && performance.now() - s.toss < FLIP_MS) return;
    s.toss = performance.now();
  };
  const local   = e   => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
  const onDown  = e   => { s.down = true; s.drag = false; sx0 = px0 = e.clientX; pt0 = performance.now(); s.vel = 0; };
  const onMove  = e   => {
    local(e);
    if (!s.down) return;
    if (!s.drag && Math.abs(e.clientX - sx0) > 5) {
      s.drag = true; el.style.cursor = 'grabbing';
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
    }
    if (s.drag) {
      const n = performance.now(), dx = e.clientX - px0;
      s.yaw += dx * 0.01;
      s.vel  = dx * 0.01 / Math.max(8, n - pt0);
      px0 = e.clientX; pt0 = n;
    }
  };
  const onUp    = ()  => { if (s.down && !s.drag) flip(); s.down = s.drag = false; el.style.cursor = 'grab'; };
  const onLeave = ()  => { if (!s.drag) mx = my = -9999; };
  const onKey   = e   => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } };

  el.addEventListener('pointerdown',  onDown);
  el.addEventListener('pointermove',  onMove);
  el.addEventListener('pointerup',    onUp);
  el.addEventListener('pointercancel',onUp);
  el.addEventListener('pointerleave', onLeave);
  el.addEventListener('keydown',      onKey);

  Promise.race([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise(r => setTimeout(r, 900)),
  ]).then(() => { if (dead) return; size(); build(); raf = requestAnimationFrame(frame); });

  return function destroy() {
    dead = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    el.removeEventListener('pointerdown',  onDown);
    el.removeEventListener('pointermove',  onMove);
    el.removeEventListener('pointerup',    onUp);
    el.removeEventListener('pointercancel',onUp);
    el.removeEventListener('pointerleave', onLeave);
    el.removeEventListener('keydown',      onKey);
    cv.remove();
  };
}
