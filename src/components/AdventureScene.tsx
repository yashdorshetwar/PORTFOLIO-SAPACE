import { useEffect, useRef, useState } from 'react';
import { COLORS as C, line, person, walkPose, wing, type Look } from './figures';

/**
 * People line up on a rope bridge to bring Yash a question. He turns to the AI beside him, it lights
 * up, and he gives them the answer. Around them are three quiet adventures: paragliding, climbing and diving.
 * Every position is a function of time, so pausing is exact.
 */
const looks: Look[] = [
  { shirt: C.ink, legs: C.sand, skin: '#b87a55', hair: '#1d1411', pack: '#d9743f' },
  { shirt: C.stone, legs: C.ink, skin: '#8d5a3b', hair: '#1d1411' },
  { shirt: C.white, legs: C.ink, skin: '#d9a47c', hair: '#5a3420' },
  { shirt: C.deep, legs: C.ink, skin: '#5f3b27', hair: '#1d1411' },
];
// Each pair comes from something Yash has built, in this order: the Plan Notice platform, the CCTV
// people counter, GradOps, the Technobase chatbot and Goods Connect.
const questions = [
  ['Can you explain this notice?', 'Yes, in a short video.'],
  ['How many people came in?', 'My tracker counts them.'],
  ['Which job suits me?', 'My app scores each one.'],
  ['Can a bot answer our customers?', 'Mine took 500+ questions a day.'],
  ['Who can supply this?', 'I can match you.'],
];
const TURN = 7.5; // seconds each person gets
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
    let w = 0, h = 0, s = 1, t = TURN * 5 + 0.3, last = 0, frame = 0, visible = true;
    let sideL = 0, sideR = 0, topL = 0, topR = 0, bridge = 0, water = 0, machineH = 0, tight = false;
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
      const small = w < 700, gx = w * (small ? 0.8 : 0.915) + Math.sin(t * 0.22) * w * (small ? 0.05 : 0.02), gy = h * (small ? 0.068 : w < 900 ? 0.08 : 0.12) + Math.sin(t * 0.44) * h * 0.012, tilt = Math.cos(t * 0.22) * 0.16;
      wing(ctx, gx, gy, s * (w < 700 ? 0.72 : 1.15), 52, 46, tilt, [C.stone, C.deep], 18);
      person(ctx, gx - Math.sin(tilt) * 24 * s, gy + (w < 700 ? 25 : 34) * s, s * (w < 700 ? 0.7 : 0.9), { ...looks[3], helmet: C.white }, { flip: Math.cos(t * 0.22) < 0, lean: -0.35, back: [2.7, 2.9], front: [2.9, 3], legBack: [1.35, 0.7], legFront: [1.5, 0.9] });

      // Rope bridge and the people crossing it
      const ropes = (dy: number): [number, number][] => Array.from({ length: 41 }, (_, i) => { const x = lerp(sideL - 6, w - sideR + 6, i / 40); return [x, sag(x) + dy]; });
      line(ctx, C.ink, 1.2, ...ropes(-20 * s));
      ropes(0).filter((_, i) => i % 2 === 0).forEach(([x, y]) => line(ctx, C.ink, 0.8, [x, y - 20 * s], [x, y]));
      const span = w - sideR - sideL, mw = Math.min(200 * s, span * 0.42), mx = w / 2 - mw / 2 + Math.min(50 * s, span * 0.23), deck = sag(w / 2), my = deck - machineH;
      const yashX = mx - 28 * s, front = yashX - 46 * s, gap = 44 * s, turn = Math.floor(t / TURN), u = t - turn * TURN;
      for (let n = turn - 1; n <= turn + 3; n += 1) {
        const at = t - n * TURN, look = looks[1 + (n % 3)];
        let x = front, moving = false;
        if (at > 3.2) { x = front + (at - 3.2) * 44 * s; moving = true; }
        else if (at < -2 * TURN) { x = lerp(sideL - 40 * s, front - 2 * gap, clamp((at + 3 * TURN) / TURN)); moving = true; }
        else if (at < 0) {
          const wait = -at % TURN, slot = Math.floor(-at / TURN);
          x = front - gap * (slot + ease(clamp(wait / 1.2))); moving = wait > 0 && wait < 1.2;
        }
        if (x > w - sideR + 30 * s) continue;
        const asking = at >= -0.2 && at < 2.6;
        person(ctx, x, sag(x) - 19 * s, s, look, moving ? walkPose((x / s) * 0.16, false)
          : { back: [-0.1, 0.1], front: asking ? [1.2 + Math.sin(t * 5) * 0.15, 2.1] : [0.15, 0.3], legBack: [-0.08, 0], legFront: [0.1, 0] });
      }
      line(ctx, C.stoneDark, 4 * s, ...ropes(1.5 * s));

      // The network lights up column by column while it works on a question
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(mx, my, mw, machineH + 5 * s, 8 * s); ctx.fill();
      const rows = [3, 4, 4, 3], stage = (u - 1.3) * 2.6;
      const glow = rows.map((_, c) => clamp(1.2 - Math.abs(stage - c - 0.5)));
      const node = (c: number, r: number): [number, number] => [mx + mw * (0.125 + c * 0.25), lerp(my + 13 * s, deck - 8 * s, rows[c] === 4 ? r / 3 : (r + 0.5) / 3)];
      for (let c = 0; c < 3; c += 1) for (let r = 0; r < rows[c]; r += 1) for (let q = 0; q < rows[c + 1]; q += 1) {
        ctx.globalAlpha = 0.22 + 0.6 * Math.max(glow[c], glow[c + 1]) * (0.5 + 0.5 * Math.sin(c * 2 + r * 3 + q * 5));
        line(ctx, C.peach, 1, node(c, r), node(c + 1, q));
      }
      ctx.globalAlpha = 1;
      rows.forEach((count, c) => {
        for (let r = 0; r < count; r += 1) {
          const [nx, ny] = node(c, r);
          ctx.fillStyle = glow[c] > 0.3 ? C.peach : C.water; ctx.beginPath(); ctx.arc(nx, ny, (3 + glow[c] * 2) * s, 0, Math.PI * 2); ctx.fill();
        }
      });

      // Yash, a little larger: faces the visitor, turns to the AI, then turns back with the answer
      const big = (tight ? 1.1 : 1.3) * s, thinking = u > 1.5 && u < 3, wave = Math.sin(t * 5) * 0.12;
      person(ctx, yashX, sag(yashX) - 19 * big, big, looks[0], { flip: !thinking, back: [-0.1, 0.1], front: thinking ? [1.5 + wave, 1.7] : u >= 3 && u < 7 ? [1.1 + wave, 1.9] : [0.15, 0.3], legBack: [-0.08, 0], legFront: [0.12, 0] });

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

      // Name tag and speech, drawn last so nothing covers the words
      const head = sag(yashX) - 53 * big, narrow = w < 700;
      ctx.textAlign = 'center'; ctx.font = '600 12px Archivo, sans-serif';
      const tag = (label: string, x: number, bottom: number) => {
        const tw = ctx.measureText(label).width + 12;
        ctx.fillStyle = C.stone; ctx.fillRect(x - tw / 2, bottom - 17, tw, 17);
        ctx.fillStyle = '#fff'; ctx.fillText(label, x, bottom - 4.5);
      };
      tag('Yash', yashX, head - 2);
      tag('AI', mx + mw / 2, my + 1);
      const say = (label: string, x: number, lo: number, hi: number, show: number, fill: string, color: string) => {
        if (show <= 0) return;
        ctx.font = `600 ${narrow ? 14 : Math.max(14, 13 * s)}px Archivo, sans-serif`;
        const size = narrow ? 14 : Math.max(14, 13 * s), bw = ctx.measureText(label).width + size * 1.7, bh = size * 2.15;
        const bottom = head - 30 + (1 - show) * 6, left = Math.max(8, Math.min(w - bw - 8, clamp(x - bw / 2, lo, Math.max(lo, hi - bw))));
        ctx.globalAlpha = show; ctx.fillStyle = fill;
        ctx.beginPath(); ctx.roundRect(left, bottom - bh, bw, bh, 7); ctx.moveTo(x - 6, bottom - 1); ctx.lineTo(x, bottom + 8); ctx.lineTo(x + 6, bottom - 1); ctx.fill();
        ctx.fillStyle = color; ctx.fillText(label, left + bw / 2, bottom - bh / 2 + size * 0.35); ctx.globalAlpha = 1;
      };
      const fade = (from: number, to: number) => clamp(Math.min(u - from, to - u) / 0.25);
      const [question, answer] = questions[turn % questions.length];
      say(question, front, -999, narrow ? w : yashX, fade(0, 3), C.ink, '#fff');
      say(answer, yashX, -999, narrow ? w : mx - 8, fade(3.1, 7.1), C.stone, '#fff');
      ctx.textAlign = 'left';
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
      tight = bridge - introBottom < 145 * s;
      machineH = small ? 62 * s : clamp(bridge - introBottom - 12 * s, 62 * s, 104 * s);
      const wall = Math.max(150 * s, h * 0.27);
      topL = small ? Math.max(introBottom + 58 * s, bridge - wall) : bridge - wall;
      topR = small ? topL - 8 * s : topL - 34 * s;
      draw();
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (pausedRef.current || !visible) return;
      t += dt; draw();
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
