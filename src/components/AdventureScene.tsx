import { useEffect, useRef, useState } from 'react';
import { COLORS as C, line, person, walkPose, wing, type Look } from './figures';

/**
 * People line up on a suspension bridge to bring Yash a question. He thinks, then gives them the answer.
 * Around them: paragliding, climbing, diving, and a skydiver who jumps from a plane, lands and walks off.
 * Every position is a function of time, so pausing is exact.
 */
const looks: Look[] = [
  { shirt: C.ink, legs: C.sand, skin: '#b87a55', hair: '#1d1411', pack: '#d9743f' },
  { shirt: C.stone, legs: C.ink, skin: '#8d5a3b', hair: '#1d1411' },
  { shirt: C.white, legs: C.ink, skin: '#d9a47c', hair: '#5a3420' },
  { shirt: C.deep, legs: C.ink, skin: '#5f3b27', hair: '#1d1411' },
];
// Each pair comes from something Yash has built, in this order: the Plan Notice platform, GradOps,
// the Technobase chatbot and Goods Connect.
const questions = [
  ['Can you explain this notice?', 'Yes, in a short video.'],
  ['Which job suits me?', 'My app scores each one.'],
  ['Can a bot answer our customers?', 'Mine took 500+ questions a day.'],
  ['Who can supply this?', 'I can match you.'],
];
const TURN = 7.5; // seconds each person gets
const JUMP = 18; // seconds from one plane to the next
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
    let w = 0, h = 0, s = 1, t = TURN * 4 + 0.3, last = 0, frame = 0, visible = true;
    let sideL = 0, sideR = 0, topL = 0, topR = 0, bridge = 0, water = 0, tower = 0, towerH = 0, planeY = 0, tight = false;
    const sag = (x: number) => {
      // The deck rests on the pier, so each side hangs a little on its own
      const [a, b] = x < tower ? [sideL, tower] : [tower, w - sideR];
      return bridge + Math.sin(clamp((x - a) / (b - a)) * Math.PI) * 5 * s;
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

      // Plane, crossing left to right. The skydiver jumps as it passes over the left rock.
      const j = (t - TURN * 4) % JUMP, land = sideL * 0.5, pace = w / 10;
      const planeX = pace * j - 60 * s, jumpAt = (land - 14 * s + 60 * s) / pace;
      if (planeX < w + 60 * s) {
        const at = (x: number, y: number): [number, number] => [planeX + x * s, planeY + (y + Math.sin(t * 1.6) * 1.5) * s];
        const shape = (color: string, ...points: [number, number][]) => { ctx.fillStyle = color; ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(...at(x, y)) : ctx.moveTo(...at(x, y)))); ctx.fill(); };
        shape(C.stoneDark, [-34, -2], [-42, -17], [-33, -17], [-22, -4]);
        shape(C.stone, [-38, -4], [-16, -8], [2, -13], [15, -11], [22, -5], [31, -3], [31, 4], [22, 8], [-8, 8]);
        shape(C.white, [-36, -1], [31, 0], [31, 2], [-30, 2]);
        shape(C.sky, [5, -10], [14, -8.5], [19, -4], [5, -4]);
        shape(C.ink, [-19, -14], [15, -14], [18, -11.5], [-20, -11.5]);
        line(ctx, C.ink, 1.3 * s, at(-3, -12), at(2, 6));
        line(ctx, C.ink, 1.6 * s, at(33, -11 * Math.abs(Math.sin(t * 23)) - 2), at(33, 11 * Math.abs(Math.sin(t * 23)) + 2));
        for (const x of [-4, 16]) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(...at(x, 12), 3 * s, 0, Math.PI * 2); ctx.fill(); }
      }

      // Paraglider, top right
      const small = w < 700, gx = w * (small ? 0.8 : 0.915) + Math.sin(t * 0.22) * w * (small ? 0.05 : 0.02), gy = h * (small ? 0.068 : w < 900 ? 0.13 : 0.17) + Math.sin(t * 0.44) * h * 0.012, tilt = Math.cos(t * 0.22) * 0.16;
      wing(ctx, gx, gy, s * (w < 700 ? 0.72 : 1.15), 52, 46, tilt, [C.stone, C.deep], 18);
      person(ctx, gx - Math.sin(tilt) * 24 * s, gy + (w < 700 ? 25 : 34) * s, s * (w < 700 ? 0.7 : 0.9), { ...looks[3], helmet: C.white }, { flip: Math.cos(t * 0.22) < 0, lean: -0.35, back: [2.7, 2.9], front: [2.9, 3], legBack: [1.35, 0.7], legFront: [1.5, 0.9] });

      // Masonry pier under the middle of the bridge, down into the water
      const deck = bridge + 9 * s, foot = water + 14 * s;
      const pier = (y: number) => lerp(21, 27, clamp((y - deck) / (foot - deck))) * s;
      ctx.fillStyle = '#a9b8c6'; ctx.beginPath(); ctx.moveTo(tower - pier(deck), deck); ctx.lineTo(tower + pier(deck), deck); ctx.lineTo(tower + pier(foot), foot); ctx.lineTo(tower - pier(foot), foot); ctx.fill();
      ctx.fillStyle = '#8c9fb1'; ctx.beginPath(); ctx.moveTo(tower + pier(deck) * 0.35, deck); ctx.lineTo(tower + pier(deck), deck); ctx.lineTo(tower + pier(foot), foot); ctx.lineTo(tower + pier(foot) * 0.35, foot); ctx.fill();
      const course = 9 * s;
      for (let i = 0, y = deck + 8 * s; y < foot; i += 1, y += course) {
        line(ctx, '#718599', 1, [tower - pier(y), y], [tower + pier(y), y]);
        for (const at of i % 2 ? [-0.5, 0.35] : [-0.1, 0.7]) line(ctx, '#718599', 1, [tower + pier(y) * at, y], [tower + pier(y) * at, Math.min(y + course, foot)]);
      }
      ctx.fillStyle = '#c3ced9'; ctx.fillRect(tower - 25 * s, deck, 50 * s, 5 * s);

      // Main cables from the top of the tower to the rock, with hangers down to the deck
      const top = bridge - towerH, half = 12 * s, ends = [sideL - 8 * s, w - sideR + 8 * s];
      for (const end of ends) {
        const cable = (k: number): [number, number] => [lerp(tower, end, k), lerp(top, bridge - 30 * s, k) + Math.sin(k * Math.PI) * towerH * 0.2];
        const parts = Math.max(3, Math.round(Math.abs(end - tower) / (26 * s)));
        for (let i = 1; i < parts; i += 1) { const [x, y] = cable(i / parts); line(ctx, C.ink, 0.8, [x, y], [x, sag(x)]); }
        line(ctx, C.ink, 2.2 * s, ...Array.from({ length: 25 }, (_, i) => cable(i / 24)));
      }

      // Handrail and the people crossing
      const along = (dy: number): [number, number][] => Array.from({ length: 61 }, (_, i) => { const x = lerp(ends[0], ends[1], i / 60); return [x, sag(x) + dy]; });
      line(ctx, C.ink, 1.1, ...along(-18 * s));
      const speed = 44 * s;
      const yashX = tower - 40 * s, front = yashX - 46 * s, gap = 44 * s, turn = Math.floor(t / TURN), u = t - turn * TURN;
      for (let n = turn - 1; n <= turn + 3; n += 1) {
        const at = t - n * TURN, look = looks[1 + (n % 3)];
        let x = front, moving = false;
        if (at > 3.2) { x = front + (at - 3.2) * speed; moving = true; }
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
      // Deck: planks on a steel beam
      line(ctx, C.sand, 3 * s, ...along(1.5 * s));
      line(ctx, C.stoneDark, 5 * s, ...along(5.5 * s));
      along(0).forEach(([x, y]) => line(ctx, C.ink, 0.8, [x, y], [x, y + 3 * s]));

      // Steel tower: two posts, cross bracing, a cap that carries the cables, and bolted joint plates at the deck
      const levels = [0, 0.34, 0.67, 1].map((k) => lerp(bridge - 2 * s, top + 4 * s, k));
      for (let i = 1; i < 3; i += 1) {
        line(ctx, C.stone, 2 * s, [tower - half, levels[i]], [tower + half, levels[i + 1]]);
        line(ctx, C.stone, 2 * s, [tower + half, levels[i]], [tower - half, levels[i + 1]]);
      }
      for (const y of levels.slice(1)) line(ctx, C.stoneDark, 3.4 * s, [tower - half, y], [tower + half, y]);
      for (const side of [-1, 1]) {
        const px = tower + side * half;
        ctx.fillStyle = C.stoneDark; ctx.fillRect(px - 3.2 * s, top + 2 * s, 6.4 * s, deck - top - 2 * s);
        ctx.fillStyle = C.stone; ctx.fillRect(px - 3.2 * s, top + 2 * s, 2.6 * s, deck - top - 2 * s);
        ctx.fillStyle = C.ink; ctx.fillRect(px - 6.5 * s, bridge - 2 * s, 13 * s, 11 * s);
        ctx.fillStyle = '#c3ced9';
        for (const [bx, by] of [[-3.8, 1], [3.8, 1], [-3.8, 6], [3.8, 6]]) { ctx.beginPath(); ctx.arc(px + bx * s, bridge + by * s, 1.1 * s, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(tower - half - 6 * s, top - 3 * s, (half + 6 * s) * 2, 6 * s, 2 * s); ctx.fill();
      ctx.beginPath(); ctx.arc(tower, top - 3 * s, 5 * s, Math.PI, 0); ctx.fill();

      // Yash, a little larger: listens, thinks with a hand to his chin, then answers
      const big = (tight ? 1.1 : 1.3) * s, thinking = u > 1.5 && u < 3, wave = Math.sin(t * 5) * 0.12;
      person(ctx, yashX, sag(yashX) - 19 * big, big, looks[0], { flip: true, back: [-0.1, 0.1], front: thinking ? [0.75, 2.75] : u >= 3 && u < 7 ? [1.1 + wave, 1.9] : [0.15, 0.3], legBack: [-0.08, 0], legFront: [0.12, 0] });

      strata(-1, sideR, topR);
      strata(1, sideL, topL);

      // Skydiver: free fall, canopy, touchdown on the rock, then a walk off the screen
      const drop = j - jumpAt, down = 7.5;
      const ground = (x: number) => topL + (x < sideL * 0.3 ? lerp(4, -7, clamp(x / (sideL * 0.3))) : lerp(-7, 0, clamp((x / sideL - 0.3) / 0.32))) * s;
      if (drop >= 0) {
        const diver: Look = { ...looks[2], shirt: C.deep, legs: C.ink, helmet: C.stone, pack: C.stoneDark };
        const goal = ground(land) - 19 * s, from = planeY + 14 * s, openY = lerp(from, goal, 0.3);
        if (drop < down) {
          const free = drop < 1.1, sway = free ? 0 : Math.sin((drop - 1.1) * 1.3) * 0.1 * clamp(down - drop);
          const y = free ? lerp(from, openY, (drop / 1.1) ** 1.6) : lerp(openY, goal, (drop - 1.1) / (down - 1.1));
          const x = land - 14 * s * (1 - clamp(drop / 2)) - sway * 60 * s;
          if (free) person(ctx, x, y, s, diver, { rot: 1.4 * clamp(drop / 0.4), back: [2.2, 2.9], front: [2.5, 3], legBack: [-0.5, -1.5], legFront: [-0.3, -1.3] });
          else {
            const open = ease(clamp((drop - 1.1) / 0.7));
            wing(ctx, x, y - 34 * s, s * open, w < 700 ? 27 : 38, 34, sway, [C.ink, C.stone], 20);
            person(ctx, x, y, s, diver, { rot: lerp(1.4, 0, open) + sway, back: [2.8, 2.9], front: [3.3, 3.2], legBack: [0.2, -0.3], legFront: [0.45, 0.1] });
          }
        } else {
          // The canopy folds down behind before the walk starts
          const rest = drop - down, fold = 1 - ease(clamp(rest / 0.9)), x = land - Math.max(0, rest - 1.1) * 30 * s, y = ground(x) - 19 * s;
          if (fold > 0) { ctx.globalAlpha = fold; wing(ctx, x + (1 - fold) * 26 * s, y - 34 * s * fold, s * lerp(0.5, 1, fold), w < 700 ? 27 : 38, 34 * fold, (1 - fold) * 0.5, [C.ink, C.stone], 20 * fold); ctx.globalAlpha = 1; }
          if (x > -30 * s) person(ctx, x, y, s, diver, rest > 1.1 ? walkPose(rest * 4.8, true) : { flip: true, back: [0.2, 0.4], front: [lerp(0.3, 2.6, fold), lerp(0.4, 2.8, fold)], legBack: [-0.12, 0], legFront: [0.14, 0] });
        }
      }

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
      ctx.textAlign = 'center'; ctx.font = '600 12px Figtree, sans-serif';
      const tag = (label: string, x: number, bottom: number) => {
        const tw = ctx.measureText(label).width + 12;
        ctx.fillStyle = C.stone; ctx.fillRect(x - tw / 2, bottom - 17, tw, 17);
        ctx.fillStyle = '#fff'; ctx.fillText(label, x, bottom - 4.5);
      };
      tag('Yash', yashX, head - 2);
      const say = (label: string, x: number, lo: number, hi: number, show: number, fill: string, color: string) => {
        if (show <= 0) return;
        ctx.font = `600 ${narrow ? 14 : Math.max(14, 13 * s)}px Figtree, sans-serif`;
        const size = narrow ? 14 : Math.max(14, 13 * s), bw = ctx.measureText(label).width + size * 1.7, bh = size * 2.15;
        const bottom = head - 30 + (1 - show) * 6, left = Math.max(8, Math.min(w - bw - 8, clamp(x - bw / 2, lo, Math.max(lo, hi - bw))));
        ctx.globalAlpha = show; ctx.fillStyle = fill;
        ctx.beginPath(); ctx.roundRect(left, bottom - bh, bw, bh, 7); ctx.moveTo(x - 6, bottom - 1); ctx.lineTo(x, bottom + 8); ctx.lineTo(x + 6, bottom - 1); ctx.fill();
        ctx.fillStyle = color; ctx.fillText(label, left + bw / 2, bottom - bh / 2 + size * 0.35); ctx.globalAlpha = 1;
      };
      const fade = (from: number, to: number) => clamp(Math.min(u - from, to - u) / 0.25);
      const [question, answer] = questions[turn % questions.length];
      say(question, front, -999, narrow ? w : yashX, fade(0, 3), C.ink, '#fff');
      say(answer, yashX, -999, narrow ? w : tower - half - 10, fade(3.1, 7.1), C.stone, '#fff');
      ctx.textAlign = 'left';
    };

    const resize = () => {
      const box = host.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      const text = host.querySelector('[data-text]')!.getBoundingClientRect();
      const introTop = text.top - box.top, introBottom = text.bottom - box.top;
      w = box.width; h = box.height;
      canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const small = w < 700;
      s = small ? 0.85 : clamp(Math.min(w / 1240, h / 700), 0.9, 1.45);
      sideL = w * (small ? 0.25 : 0.18); sideR = w * (small ? 0.23 : 0.17);
      water = h - Math.max(84 * s, h * 0.15);
      bridge = water - 44 * s;
      tight = bridge - introBottom < 145 * s;
tower = w / 2 + Math.min(40 * s, (w - sideL - sideR) * 0.14);
      towerH = small ? 88 * s : clamp(bridge - introBottom - 24 * s, 96 * s, 132 * s);
      // Above the headline where there is room, just under it on phones
      planeY = small ? introBottom + 30 * s : Math.min(38 * s, introTop * 0.55);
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
    const seen = new IntersectionObserver(([entry]) => { visible = entry.intersectionRatio >= 0.3; }, { threshold: [0, 0.3] });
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
