import { useEffect, useRef, useState } from 'react';
import { COLORS as C, line, person, walkPose, wing, type Look } from './figures';

/**
 * A quiet scene: a few people cross a rope bridge, and a detection box follows Yash. Around them are
 * three adventures: paragliding, climbing and diving.
 * Every position is a function of time, so pausing is exact.
 */
const looks: Look[] = [
  { shirt: C.ink, legs: C.sand, skin: '#b87a55', hair: '#1d1411', pack: '#d9743f' },
  { shirt: C.stone, legs: C.ink, skin: '#8d5a3b', hair: '#1d1411' },
  { shirt: C.white, legs: C.ink, skin: '#d9a47c', hair: '#5a3420' },
  { shirt: C.deep, legs: C.ink, skin: '#5f3b27', hair: '#1d1411' },
];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const ease = (k: number) => k * k * (3 - 2 * k);

export default function AdventureScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current, host = canvas?.parentElement, ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx) return;
    let w = 0, h = 0, s = 1, t = 5, last = 0, frame = 0, visible = true;
    let sideL = 0, sideR = 0, topL = 0, topR = 0, bridge = 0, water = 0;
    const walkers = [0, 1, 2, 3].map((i) => ({ start: 0.4 + i * 0.25, look: looks[i], id: i, x: 0 }));

    const placeWalkers = () => {
      const span = w - sideR - sideL + 80;
      for (const p of walkers) p.x = sideL - 40 + ((p.start + (t * 22 * s) / span) % 1) * span;
    };
    const sag = (x: number) => {
      const k = clamp((x - sideL) / (w - sideR - sideL));
      return bridge + Math.sin(k * Math.PI) * 9 * s;
    };

    const strata = (side: 1 | -1, width: number, top: number) => {
      // side 1 grows from the left edge, -1 from the right.
      const X = (v: number) => (side === 1 ? v : w - v);
      const H = h - top;
      const face: [number, number][] = [
        [0, top + 4 * s], [width * 0.3, top - 7 * s], [width * 0.62, top], [width * 0.95, top + 1 * s], [width, top + 12 * s],
        [width * 0.97, top + H * 0.2], [width * 1.03, top + H * 0.24], [width * 1.01, top + H * 0.46],
        [width * 1.09, top + H * 0.52], [width * 1.07, top + H * 0.74], [width * 1.2, h], [0, h],
      ];
      ctx.fillStyle = C.rock; ctx.beginPath();
      face.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), y) : ctx.moveTo(X(x), y))); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      [[0.1, 0.05, C.rockLight], [0.24, 0.035, C.stone], [0.36, 0.07, C.rockLight], [0.52, 0.03, C.stoneDark], [0.64, 0.05, C.rockLight]].forEach(([at, thick, color]) => {
        const y = top + H * (at as number);
        ctx.fillStyle = color as string; ctx.beginPath(); ctx.moveTo(X(0), y);
        ctx.lineTo(X(width * 0.5), y - 5 * s); ctx.lineTo(X(width * 1.3), y + 3 * s);
        ctx.lineTo(X(width * 1.3), y + 3 * s + H * (thick as number)); ctx.lineTo(X(width * 0.4), y + H * (thick as number) * 0.7); ctx.lineTo(X(0), y + H * (thick as number)); ctx.fill();
      });
      ctx.fillStyle = 'rgba(80, 26, 14, 0.2)';
      ctx.beginPath(); ctx.moveTo(X(width * 0.36), top - 9 * s); ctx.lineTo(X(width * 0.3), top + H * 0.5); ctx.lineTo(X(width * 0.42), h); ctx.lineTo(X(0), h); ctx.lineTo(X(0), top - 9 * s); ctx.fill();
      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      // Far mesas on the horizon
      ctx.fillStyle = C.far; ctx.beginPath(); ctx.moveTo(0, water + 12 * s);
      [[0.12, 0.09], [0.2, 0.09], [0.24, 0.17], [0.36, 0.17], [0.39, 0.06], [0.55, 0.05], [0.6, 0.12], [0.63, 0.21], [0.72, 0.21], [0.76, 0.1], [1, 0.08]]
        .forEach(([x, y]) => ctx.lineTo(w * x, water - h * y * 0.75));
      ctx.lineTo(w, water + 12 * s); ctx.fill();

      // Paraglider, top right
      const small = w < 700, gx = w * (small ? 0.8 : 0.915) + Math.sin(t * 0.22) * w * (small ? 0.05 : 0.02), gy = h * (small ? 0.05 : 0.12) + Math.sin(t * 0.44) * h * 0.012, tilt = Math.cos(t * 0.22) * 0.16;
      wing(ctx, gx, gy, s * (w < 700 ? 0.72 : 1.15), 52, 46, tilt, [C.stone, C.deep], 18);
      person(ctx, gx - Math.sin(tilt) * 24 * s, gy + (w < 700 ? 25 : 34) * s, s * (w < 700 ? 0.7 : 0.9), { ...looks[3], helmet: C.white }, { flip: Math.cos(t * 0.22) < 0, lean: -0.35, back: [2.7, 2.9], front: [2.9, 3], legBack: [1.35, 0.7], legFront: [1.5, 0.9] });

      // Rope bridge and the people crossing it
      const ropes = (dy: number): [number, number][] => Array.from({ length: 41 }, (_, i) => { const x = lerp(sideL - 6, w - sideR + 6, i / 40); return [x, sag(x) + dy]; });
      line(ctx, C.ink, 1.2, ...ropes(-20 * s));
      ropes(0).filter((_, i) => i % 2 === 0).forEach(([x, y]) => line(ctx, C.ink, 0.8, [x, y - 20 * s], [x, y]));
      for (const p of walkers) person(ctx, p.x, sag(p.x) - 19 * s, s, p.look, walkPose(t * 4.4 + p.id * 2, false));
      line(ctx, C.stoneDark, 4 * s, ...ropes(1.5 * s));

      // The one AI touch in the scene: a detection box that follows Yash
      const yash = walkers[0], bx = yash.x - 19 * s, by = sag(yash.x) - 53 * s;
      ctx.font = '600 13px Archivo, sans-serif';
      ctx.strokeStyle = C.stone; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by, 38 * s, 54 * s);
      ctx.fillStyle = C.stone; ctx.fillRect(bx - 0.75, by - 18, ctx.measureText('Yash').width + 12, 18);
      ctx.fillStyle = '#fff'; ctx.fillText('Yash', bx + 5, by - 4.5);

      strata(-1, sideR, topR);
      strata(1, sideL, topL);

      // Climber on the left face: up slowly, down on the rope
      const c = t % 20, up = c < 14 ? c / 14 : 1 - ease((c - 14) / 6);
      const cy = lerp(bridge - 44 * s, topL + 38 * s, up), grip = c < 14 ? Math.sin(t * 2.6) : 0;
      const cx = sideL * lerp(1.045, 1.0, clamp((bridge - cy) / (bridge - topL))) + 5 * s;
      line(ctx, C.ink, 1.2, [sideL * 0.96, topL + 2 * s], [cx - 2 * s, cy], [cx + 4 * s, bridge - 4 * s]);
      person(ctx, cx, cy, s, { ...looks[2], shirt: C.deep, helmet: C.stone }, { flip: true, lean: -0.12, back: [2.5 + grip * 0.35, 2.8 + grip * 0.2], front: [2.5 - grip * 0.35, 2.8 - grip * 0.2], legBack: [1.3 + grip * 0.4, -0.3], legFront: [1.3 - grip * 0.4, -0.3] });

      // Water
      ctx.fillStyle = C.water; ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w + 16; x += 16) ctx.lineTo(x, water + 4 * s + Math.sin(x * 0.022 + t * 0.9) * 2.6 * s);
      ctx.lineTo(w, h); ctx.fill();
      ctx.fillStyle = C.deep; ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w + 24; x += 24) ctx.lineTo(x, lerp(water, h, 0.72) + Math.sin(x * 0.011 + 1) * 7 * s);
      ctx.lineTo(w, h); ctx.fill();
      const depth = h - water;
      {
        const sweep = t * 0.07, dx = w * (0.67 + 0.17 * Math.sin(sweep)), dy = water + depth * 0.5 + Math.sin(t * 0.8) * 4 * s;
        const flip = Math.cos(sweep) < 0, d = flip ? -1 : 1, kick = Math.sin(t * 3.2) * 0.28;
        const suit: Look = { ...looks[3], shirt: C.ink, legs: C.ink, pack: C.stone };
        person(ctx, dx, dy, s, suit, { rot: d * 1.5, flip, back: [0.7, 1], front: [0.4, 0.8], legBack: [kick, kick * 0.6], legFront: [-kick, -kick * 0.6] });
        for (const k of [kick, -kick]) line(ctx, C.stone, 3.4 * s, [dx - d * 18 * s, dy + k * 14 * s], [dx - d * 28 * s, dy + k * 26 * s]);
        ctx.strokeStyle = C.white; ctx.lineWidth = 1.2;
        for (let n = 0; n < 4; n += 1) {
          const rise = (t * 0.5 + n / 4) % 1, by = lerp(dy - 6 * s, water + 9 * s, rise);
          ctx.beginPath(); ctx.arc(dx + d * 27 * s + Math.sin(rise * 9 + n) * 3 * s, by, (1.4 + n * 0.5) * s, 0, Math.PI * 2); ctx.stroke();
        }
      }
    };

    const resize = () => {
      const box = host.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      const dock = parseFloat(getComputedStyle(host).getPropertyValue('--dock-px')) || 56;
      const text = host.querySelector('[data-text]')!.getBoundingClientRect();
      const introBottom = text.bottom - box.top;
      w = box.width; h = box.height - dock;
      canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const small = w < 700;
      s = small ? 0.85 : clamp(Math.min(w / 1240, h / 700), 0.9, 1.45);
      sideL = w * (small ? 0.25 : 0.18); sideR = w * (small ? 0.23 : 0.17);
      water = h - Math.max(84 * s, h * 0.15);
      bridge = water - 44 * s;
      const wall = Math.max(150 * s, h * 0.27);
      topL = small ? Math.max(introBottom + 58 * s, bridge - wall) : bridge - wall;
      topR = small ? topL - 8 * s : topL - 34 * s;
      placeWalkers(); draw();
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (pausedRef.current || !visible) return;
      t += dt; placeWalkers(); draw();
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(host);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    seen.observe(canvas);
    document.fonts.ready.then(resize);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame); sizes.disconnect(); seen.disconnect();
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="scene" aria-hidden="true" />
      <button type="button" className="pause" onClick={() => setPaused((value) => !value)}>{paused ? 'Play' : 'Pause'}<span className="sr-only"> animation</span></button>
    </>
  );
}
