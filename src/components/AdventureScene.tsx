import { useEffect, useRef, useState } from 'react';
import { COLORS as C, line, person, walkPose, wing, type Look } from './figures';

/**
 * The middle shows Yash's day job: people carry dense notices across the bridge, through an AI
 * machine with the platform's four real steps, and come out with a video. Around it are seven
 * adventures, which a small detector names one at a time. It is a drawing, not live data.
 * Every position is a function of time, so pausing is exact.
 */
const looks: Look[] = [
  { shirt: C.ink, legs: C.sand, skin: '#b87a55', hair: '#1d1411', pack: '#d9743f' },
  { shirt: C.stone, legs: C.ink, skin: '#8d5a3b', hair: '#1d1411' },
  { shirt: C.white, legs: C.ink, skin: '#d9a47c', hair: '#5a3420' },
  { shirt: C.deep, legs: C.ink, skin: '#5f3b27', hair: '#1d1411' },
  { shirt: C.ink, legs: C.stoneDark, skin: '#e6b890', hair: '#7a4a24' },
  { shirt: C.stone, legs: C.sand, skin: '#c98f66', hair: '#1d1411' },
];
type Spot = { x: number; y: number; r: number; label: string };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const ease = (k: number) => k * k * (3 - 2 * k);

export default function AdventureScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current, host = canvas?.parentElement, ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx) return;
    let w = 0, h = 0, s = 1, t = 5, last = 0, frame = 0, count = 0, visible = true;
    let sideL = 0, sideR = 0, topL = 0, topR = 0, bridge = 0, water = 0, fallEnd = 0, machineH = 0;
    const pointer = { x: -999, y: -999 };
    const steps = ['Read', 'Write', 'Narrate', 'Render'];
    const walkers = Array.from({ length: 6 }, (_, i) => ({ start: i / 6, look: looks[[1, 2, 3, 4, 5, 2][i]], id: i, x: 0 }));

    const placeWalkers = () => {
      const span = w - sideR - sideL + 80;
      for (const p of walkers) {
        const x = sideL - 40 + ((p.start + (t * 26 * s) / span) % 1) * span;
        if (p.x && x - p.x < 40 && p.x < w / 2 && x >= w / 2) {
          count += 1;
          if (countRef.current) countRef.current.textContent = String(count);
        }
        p.x = x;
      }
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
      const spots: Spot[] = [];

      // Far mesas on the horizon
      ctx.fillStyle = C.far; ctx.beginPath(); ctx.moveTo(0, water + 12 * s);
      [[0.12, 0.09], [0.2, 0.09], [0.24, 0.17], [0.36, 0.17], [0.39, 0.06], [0.55, 0.05], [0.6, 0.12], [0.63, 0.21], [0.72, 0.21], [0.76, 0.1], [1, 0.08]]
        .forEach(([x, y]) => ctx.lineTo(w * x, water - h * y * 0.75));
      ctx.lineTo(w, water + 12 * s); ctx.fill();

      // Paraglider, top right
      const gx = w * (w < 700 ? 0.86 : 0.88) + Math.sin(t * 0.22) * w * 0.05, gy = h * 0.17 + Math.sin(t * 0.44) * h * 0.035, tilt = Math.cos(t * 0.22) * 0.16;
      wing(ctx, gx, gy, s * (w < 700 ? 0.72 : 1.15), 52, 46, tilt, [C.stone, C.deep], 18);
      person(ctx, gx - Math.sin(tilt) * 24 * s, gy + (w < 700 ? 25 : 34) * s, s * (w < 700 ? 0.7 : 0.9), { ...looks[3], helmet: C.white }, { flip: Math.cos(t * 0.22) < 0, lean: -0.35, back: [2.7, 2.9], front: [2.9, 3], legBack: [1.35, 0.7], legFront: [1.5, 0.9] });
      spots.push({ x: gx, y: gy, r: 62 * s, label: 'Paragliding' });

      // Skydiver, top left: free fall, open, drift down
      const cycle = (t + 3) % 17, sx = w * 0.085 + Math.sin(t * 0.7) * 10 * s;
      const openAt = fallEnd * 0.32;
      const sy = cycle < 3 ? lerp(-60 * s, openAt, cycle / 3) : lerp(openAt, fallEnd, (cycle - 3) / 14);
      ctx.globalAlpha = clamp((17 - cycle) / 1.2);
      if (cycle < 3) {
        person(ctx, sx, sy, s, { ...looks[1], helmet: C.ink, pack: C.ink }, { rot: 1.45 + Math.sin(t * 5) * 0.06, back: [2.2, 2.9], front: [2.5, 3], legBack: [-0.5, -1.5], legFront: [-0.3, -1.3] });
      } else {
        const open = ease(clamp((cycle - 3) / 0.7)), sway = Math.sin(t * 1.1) * 0.09;
        wing(ctx, sx, sy - 34 * s, s * open, w < 700 ? 27 : 38, 34, sway, [C.ink, C.stone], 20);
        person(ctx, sx, sy, s, { ...looks[1], helmet: C.ink }, { rot: sway, back: [2.8, 2.9], front: [3.3, 3.2], legBack: [0.2, -0.3], legFront: [0.45, 0.1] });
      }
      ctx.globalAlpha = 1;
      spots.push({ x: sx, y: sy - 24 * s, r: 55 * s, label: 'Skydiving' });

      // Rope bridge, with notices going in and videos coming out
      const ropeSteps = 40, mid = w / 2;
      const ropes = (dy: number): [number, number][] => Array.from({ length: ropeSteps + 1 }, (_, i) => { const x = lerp(sideL - 6, w - sideR + 6, i / ropeSteps); return [x, sag(x) + dy]; });
      line(ctx, C.ink, 1.2, ...ropes(-20 * s));
      ropes(0).filter((_, i) => i % 2 === 0).forEach(([x, y]) => line(ctx, C.ink, 0.8, [x, y - 20 * s], [x, y]));
      const span = w - sideR - sideL, mw = Math.min(250 * s, span * 0.5), deck = sag(mid), mx = mid - mw / 2, my = deck - machineH;
      for (const p of walkers) {
        const y = sag(p.x) - 19 * s, stepPose = walkPose(t * 5.2 + p.id, false);
        person(ctx, p.x, y, s, p.look, { ...stepPose, back: [2.5, 2.9], front: [2.6, 3] });
        const top = y - 49 * s;
        if (p.x < mid) {
          ctx.fillStyle = C.white; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.rect(p.x - 6 * s, top, 17 * s, 21 * s); ctx.fill(); ctx.stroke();
          for (let n = 0; n < 5; n += 1) line(ctx, C.ink, 1, [p.x - 3 * s, top + (4 + n * 3.3) * s], [p.x + (n === 4 ? 3 : 8) * s, top + (4 + n * 3.3) * s]);
        } else {
          ctx.fillStyle = C.stone; ctx.beginPath(); ctx.roundRect(p.x - 12 * s, top + 1 * s, 29 * s, 19 * s, 3 * s); ctx.fill();
          ctx.fillStyle = C.white; ctx.beginPath(); ctx.moveTo(p.x - 1 * s, top + 5.5 * s); ctx.lineTo(p.x + 8 * s, top + 10.5 * s); ctx.lineTo(p.x - 1 * s, top + 15.5 * s); ctx.fill();
        }
      }
      line(ctx, C.stoneDark, 4 * s, ...ropes(1.5 * s));

      // The AI machine: a small network whose columns light up as each notice passes through
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(mx, my, mw, machineH + 5 * s, 8 * s); ctx.fill();
      const labels = mw > 190, glow = steps.map((_, i) => Math.max(...walkers.map((p) => clamp(1 - Math.abs((p.x - mx) / mw - (i + 0.5) / 4) * 5))));
      const netBottom = my + machineH - (labels ? 19 : 9) * s, rows = [3, 4, 4, 3];
      const node = (c: number, r: number): [number, number] => [mx + mw * (0.125 + c * 0.25), lerp(my + 12 * s, netBottom - 4 * s, rows[c] === 4 ? r / 3 : (r + 0.5) / 3)];
      for (let c = 0; c < 3; c += 1) for (let r = 0; r < rows[c]; r += 1) for (let q = 0; q < rows[c + 1]; q += 1) {
        ctx.globalAlpha = 0.16 + 0.6 * Math.min(glow[c] + glow[c + 1], 1) * (0.5 + 0.5 * Math.sin(t * 7 + c * 2 + r * 3 + q * 5));
        line(ctx, '#f0b79f', 1, node(c, r), node(c + 1, q));
      }
      ctx.globalAlpha = 1;
      steps.forEach((name, c) => {
        for (let r = 0; r < rows[c]; r += 1) {
          const [nx, ny] = node(c, r);
          ctx.fillStyle = glow[c] > 0.25 ? '#f0b79f' : '#7fa8cd'; ctx.beginPath(); ctx.arc(nx, ny, (2.8 + glow[c] * 1.7) * s, 0, Math.PI * 2); ctx.fill();
        }
        if (labels) {
          ctx.font = `600 ${Math.max(11, 11.5 * s)}px Archivo, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = glow[c] > 0.25 ? '#f0b79f' : '#fff';
          ctx.fillText(name, node(c, 0)[0], deck - 5 * s); ctx.textAlign = 'left';
        }
      });

      ctx.font = '600 12px Archivo, sans-serif';
      const tag = (x: number, y: number, bw: number, bh: number, label: string, color: string) => {
        ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.strokeRect(x - bw / 2, y, bw, bh);
        const tw = ctx.measureText(label).width + 10, left = clamp(x - bw / 2 - 0.75, 2, w - tw - 2);
        ctx.fillStyle = color; ctx.fillRect(left, y - 17, tw, 17);
        ctx.fillStyle = '#fff'; ctx.fillText(label, left + 5, y - 4.5);
      };

      // Yash, running the machine from a laptop
      const yx = mx + mw + (w < 700 ? 22 : 34) * s, yy = sag(yx) - 19 * s, typing = Math.sin(t * 9) * 0.12;
      person(ctx, yx, yy, s, looks[0], { flip: true, back: [0.5, 1.75 + typing], front: [0.6, 1.75 - typing], legBack: [-0.08, 0], legFront: [0.12, 0] });
      line(ctx, C.white, 2.6 * s, [yx - 9 * s, yy - 6 * s], [yx - 19 * s, yy - 6 * s], [yx - 23 * s, yy - 15 * s]);
      line(ctx, C.ink, 1.2 * s, [yx - 9 * s, yy - 4.4 * s], [yx - 20 * s, yy - 4.4 * s], [yx - 24.4 * s, yy - 15 * s]);

      // Bungee jumper, falling from the ledge on the right
      const ledgeX = w - sideR - 34 * s, ledgeY = topR + 6 * s, room = bridge - 62 * s - ledgeY;
      const b = t % 13;
      strata(-1, sideR, topR);
      ctx.fillStyle = C.stoneDark; ctx.beginPath(); ctx.roundRect(ledgeX - 6 * s, ledgeY, 60 * s, 6 * s, 2); ctx.fill();
      const jumper: Look = { ...looks[2], shirt: C.ink, legs: C.stone };
      if (b < 2) {
        const k = b / 2;
        person(ctx, ledgeX + lerp(16, 2, k) * s, ledgeY - 19 * s, s, jumper, walkPose(k * 6, true));
        spots.push({ x: ledgeX, y: ledgeY - 20 * s, r: 36 * s, label: 'Bungee jumping' });
      } else {
        const j = b - 2;
        const drop = b < 11
          ? (j < 1 ? room * j * j : room * (0.62 + 0.38 * Math.cos((j - 1) * 2.4) * Math.exp(-(j - 1) * 0.28)))
          : lerp(room * 0.6, 14 * s, ease((b - 11) / 2));
        const jx = ledgeX - 8 * s + Math.sin(j * 1.3) * 5 * s, feet = ledgeY + drop - 18 * s;
        const turn = Math.PI * ease(clamp(j / 0.6));
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ledgeX - 4 * s, ledgeY + 3 * s);
        ctx.quadraticCurveTo(jx + (1 - drop / room) * 22 * s, ledgeY + drop * 0.5, jx, feet); ctx.stroke();
        person(ctx, jx, feet + 18 * s, s, jumper, { rot: turn, back: [1.9 + Math.sin(t * 4) * 0.2, 2.2], front: [-1.9 - Math.sin(t * 4) * 0.2, -2.2], legBack: [0.06, 0], legFront: [-0.06, 0] });
        spots.push({ x: jx, y: feet + 28 * s, r: 40 * s, label: 'Bungee jumping' });
      }

      // Hikers walk behind the rim, so draw them before the left rock
      const trail = sideL * 0.5;
      [0, 1].forEach((i) => {
        const back = Math.floor((t * 9 * s) / trail) % 2 === 1, k = ((t * 9 * s) % trail) / trail;
        const x = lerp(sideL * 0.16, sideL * 0.16 + trail, back ? 1 - k : k) + (back ? 1 : -1) * i * -26 * s + 6 * s;
        const y = topL - 21 * s, d = back ? -1 : 1, phase = t * 2.6 + i * 2;
        person(ctx, x, y, s, i ? { ...looks[4], pack: C.stoneDark } : { ...looks[5], pack: C.ink }, { ...walkPose(phase, back), lean: 0.1, front: [0.7, 1.4] });
        line(ctx, C.ink, 1.3, [x + d * 12 * s, y - 13 * s], [x + d * (13 + Math.sin(phase) * 5) * s, y + 19 * s]);
        if (!i) spots.push({ x, y: y - 6 * s, r: 40 * s, label: 'Hiking' });
      });
      strata(1, sideL, topL);

      // Climber on the left face: up slowly, down on the rope
      const c = t % 20, up = c < 14 ? c / 14 : 1 - ease((c - 14) / 6);
      const cy = lerp(bridge - 44 * s, topL + 38 * s, up), grip = c < 14 ? Math.sin(t * 2.6) : 0;
      const cx = sideL * lerp(1.045, 1.0, clamp((bridge - cy) / (bridge - topL))) + 5 * s;
      line(ctx, C.ink, 1.2, [sideL * 0.96, topL + 2 * s], [cx - 2 * s, cy], [cx + 4 * s, bridge - 4 * s]);
      person(ctx, cx, cy, s, { ...looks[2], shirt: C.deep, helmet: C.stone }, { flip: true, lean: -0.12, back: [2.5 + grip * 0.35, 2.8 + grip * 0.2], front: [2.5 - grip * 0.35, 2.8 - grip * 0.2], legBack: [1.3 + grip * 0.4, -0.3], legFront: [1.3 - grip * 0.4, -0.3] });
      spots.push({ x: cx, y: cy - 6 * s, r: 38 * s, label: 'Climbing' });

      // Kayak on the surface, partly behind the wave
      const kx = lerp(sideL * 1.35, w - sideR * 1.5, 0.5 - 0.5 * Math.cos(t * 0.06)), ky = water + Math.sin(t * 1.4) * 1.8 * s, kd = Math.sin(t * 0.06) >= 0 ? 1 : -1;
      const stroke = Math.sin(t * 2.4);
      person(ctx, kx, ky - 3 * s, s * 0.9, looks[1], { flip: kd < 0, lean: 0.08, back: [1.1 + stroke * 0.4, 1.7], front: [1.3 - stroke * 0.4, 1.7], legBack: [1.5, 1.5], legFront: [1.5, 1.5] });
      line(ctx, C.ink, 1.8, [kx + kd * 10 * s - 21 * s, ky - 13 * s + stroke * 11 * s], [kx + kd * 10 * s + 21 * s, ky - 13 * s - stroke * 11 * s]);
      ctx.fillStyle = C.stone; ctx.beginPath(); ctx.moveTo(kx - 36 * s, ky - 6 * s); ctx.quadraticCurveTo(kx, ky + 3 * s, kx + 36 * s, ky - 6 * s); ctx.quadraticCurveTo(kx, ky + 15 * s, kx - 36 * s, ky - 6 * s); ctx.fill();
      spots.push({ x: kx, y: ky - 12 * s, r: (w < 700 ? 26 : 34) * s, label: 'Kayaking' });

      // Water
      ctx.fillStyle = C.water; ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w + 16; x += 16) ctx.lineTo(x, water + 4 * s + Math.sin(x * 0.022 + t * 0.9) * 2.6 * s);
      ctx.lineTo(w, h); ctx.fill();
      ctx.fillStyle = C.deep; ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w + 24; x += 24) ctx.lineTo(x, lerp(water, h, 0.72) + Math.sin(x * 0.011 + 1) * 7 * s);
      ctx.lineTo(w, h); ctx.fill();
      const depth = h - water;
      for (let i = 0; i < 6; i += 1) {
        const fx = ((((i * 0.021 + t * 0.012) % 1.1) + 1.1) % 1.1) * w - 30, fy = water + depth * (0.5 + ((i * 3) % 5) * 0.075) + Math.sin(t + i) * 2;
        ctx.fillStyle = i % 3 ? C.sky : C.rockLight; ctx.beginPath(); ctx.ellipse(fx, fy, 5.5 * s, 2.4 * s, 0, 0, Math.PI * 2);
        ctx.moveTo(fx - 4 * s, fy); ctx.lineTo(fx - 9 * s, fy - 3 * s); ctx.lineTo(fx - 9 * s, fy + 3 * s); ctx.fill();
      }
      [0, 1].forEach((i) => {
        const sweep = t * 0.07 + i * 0.55, dx = w * (0.67 + 0.17 * Math.sin(sweep)) - i * 80 * s, dy = water + depth * (0.44 + i * 0.2) + Math.sin(t * 0.8 + i) * 4 * s;
        const flip = Math.cos(sweep) < 0, d = flip ? -1 : 1, kick = Math.sin(t * 3.2 + i) * 0.28;
        const suit: Look = { ...looks[3 + i], shirt: C.ink, legs: C.ink, pack: i ? C.white : C.stone };
        person(ctx, dx, dy, s, suit, { rot: d * 1.5, flip, back: [0.7, 1], front: [0.4, 0.8], legBack: [kick, kick * 0.6], legFront: [-kick, -kick * 0.6] });
        for (const k of [kick, -kick]) line(ctx, C.stone, 3.4 * s, [dx - d * 18 * s, dy + k * 14 * s], [dx - d * 28 * s, dy + k * 26 * s]);
        ctx.strokeStyle = C.white; ctx.lineWidth = 1.2;
        for (let n = 0; n < 4; n += 1) {
          const rise = (t * 0.5 + n / 4 + i * 0.13) % 1, by = lerp(dy - 6 * s, water + 9 * s, rise);
          ctx.beginPath(); ctx.arc(dx + d * 27 * s + Math.sin(rise * 9 + n) * 3 * s, by, (1.4 + n * 0.5) * s, 0, Math.PI * 2); ctx.stroke();
        }
        if (!i) spots.push({ x: dx, y: dy, r: 42 * s, label: 'Scuba diving' });
      });

      // The detector names whatever the pointer is near, or takes the adventures in turn
      const near = spots.find((p) => Math.hypot(p.x - pointer.x, p.y - pointer.y) < p.r + 12) ?? spots[Math.floor(t / 2.6) % spots.length];
      tag(near.x, near.y - near.r * 0.85, near.r * 1.7, near.r * 1.7, near.label, C.ink);
      tag(yx - 5 * s, yy - 33 * s, 42 * s, 53 * s, 'Yash', C.stone);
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
      machineH = clamp(bridge - introBottom - 6 * s, 54 * s, 104 * s);
      const wall = Math.max(150 * s, h * 0.27);
      topL = small ? Math.max(introBottom + 58 * s, bridge - wall) : bridge - wall;
      topR = small ? topL - 8 * s : topL - 34 * s;
      fallEnd = small ? Math.max(70, text.top - box.top - 26 * s) : topL - 52 * s;
      placeWalkers(); draw();
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (pausedRef.current || !visible) return;
      t += dt; placeWalkers(); draw();
    };
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left; pointer.y = e.clientY - box.top;
      if (pausedRef.current) draw();
    };
    const leave = () => { pointer.x = -999; if (pausedRef.current) draw(); };
    const sizes = new ResizeObserver(resize);
    sizes.observe(host);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    seen.observe(canvas);
    host.addEventListener('pointermove', move); host.addEventListener('pointerleave', leave);
    document.fonts.ready.then(resize);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame); sizes.disconnect(); seen.disconnect();
      host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="scene" aria-hidden="true" />
      <p className="counter">
        <span aria-hidden="true">Notices turned into videos: <span ref={countRef} className="count">0</span></span>
        <button type="button" onClick={() => setPaused((value) => !value)}>{paused ? 'Play' : 'Pause'}<span className="sr-only"> animation</span></button>
      </p>
    </>
  );
}
