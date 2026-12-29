import { useEffect, useRef } from 'react';
import { COLORS as C, line, person, walkPose, wing, type Look } from './figures';

/**
 * People line up on a suspension bridge to bring Yash a question. He thinks, then gives them the answer,
 * and they walk on. Around them: a traveler photographing birds, bungee jumping, kayaking, diving, and a
 * skydiver who jumps from a plane, lands and walks off.
 * Every position is a function of time, so the scene can hold still for people who ask for less motion.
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
const BUNGEE = 20.5; // seconds for one jump and the climb back
const JUMP = 18; // seconds from one plane to the next
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const ease = (k: number) => k * k * (3 - 2 * k);

export default function AdventureScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current, host = canvas?.parentElement, ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx) return;
    let w = 0, h = 0, s = 1, t = TURN * 4 + 0.3, last = 0, frame = 0, visible = true;
    let sideL = 0, sideR = 0, topL = 0, topR = 0, bridge = 0, water = 0, tower = 0, towerH = 0, planeY = 0, birdY = 0, tight = false;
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
      const j = (t - TURN * 4) % JUMP, land = sideL * (w < 700 ? 0.42 : 0.5), pace = w / 10;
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

      // Birds gliding past the traveler
      const flight = (t * 0.032 + 0.24) % 1;
      [[0, 0], [-26, -11], [-30, 10], [-54, -20], [-60, 17]].forEach(([dx, dy], i) => {
        const x = lerp(-20 * s, w + 90 * s, flight) + dx * s, y = birdY + dy * s + Math.sin(t * 0.8 + i) * 4 * s, beat = Math.sin(t * 6 + i * 1.3), size = (i ? 8 : 9.5) * s;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.8 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - size, y - beat * 4.5 * s);
        ctx.quadraticCurveTo(x - size * 0.45, y - 4 * s - beat * 2 * s, x, y); ctx.quadraticCurveTo(x + size * 0.45, y - 4 * s - beat * 2 * s, x + size, y - beat * 4.5 * s); ctx.stroke();
      });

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

      // Bungee jumper on the right rock: walk out, jump, bounce, swing to the wall, climb back up, repeat
      const b = (t - TURN * 4 + 17.5) % BUNGEE, rim = w - sideR, tip = rim - 34 * s, hang = Math.max(70 * s, bridge - 116 * s - topR), stand = topR - 19 * s;
      const jumper: Look = { ...looks[1], shirt: C.ink, legs: C.deep, helmet: C.white };
      const bounce = (k: number) => topR + 18 * s + hang * (k < 0.9 ? (k / 0.9) ** 2 : 0.62 + 0.38 * Math.cos((k - 0.9) * 2.4) * Math.exp(-(k - 0.9) * 0.32));
      const wall = (y: number) => w - sideR * lerp(1.045, 1, clamp((bridge - y) / (bridge - topR))) - 5 * s;
      const cord = (x: number, y: number, slack: number) => {
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5 * Math.min(s, 1.2); ctx.beginPath(); ctx.moveTo(tip + 4 * s, topR + 3 * s);
        ctx.quadraticCurveTo((tip + x) / 2 - slack * s, Math.max(topR, y) * 0.5 + topR * 0.5 + slack * s, x, y); ctx.stroke();
      };
      strata(-1, sideR, topR);
      const low = bounce(7.6), high = topR + 24 * s;
      if (b < 2.2) {
        const x = lerp(rim + 10 * s, tip + 4 * s, clamp(b / 1.5));
        person(ctx, x, stand, s, jumper, b < 1.5 ? walkPose(b * 5, true) : { flip: true, lean: 0.15, back: [1.7, 1.8], front: [1.7, 1.8], legBack: [-0.05, 0], legFront: [0.1, 0] });
      } else if (b < 9.8) {
        const k = b - 2.2, turn = ease(clamp(k / 0.7)), out = Math.sin(clamp(k / 1.4) * Math.PI) * -16 * s + Math.sin(k * 1.4) * 4 * s;
        const x = tip + out, y = k < 0.5 ? lerp(stand, bounce(k), k / 0.5) : bounce(k), flap = Math.sin(t * 5) * 0.2;
        cord(x, y - 18 * s * turn, 26 * (1 - clamp(k / 0.9)));
        person(ctx, x, y, s, jumper, { rot: -Math.PI * turn, back: [2 + flap, 2.3], front: [-2 - flap, -2.3], legBack: [0.06, 0], legFront: [-0.06, 0] });
      } else if (b < 19) {
        const swing = ease(clamp((b - 9.8) / 1.4)), up = clamp((b - 11.2) / 7.8), y = lerp(low, high, up), x = lerp(tip, wall(y), swing), grip = b > 11.2 ? Math.sin(t * 3.4) : 0;
        cord(x - 2 * s, lerp(y - 18 * s, y + 2 * s, swing), 8 * swing * up);
        person(ctx, x, y, s, jumper, { rot: -Math.PI * (1 - swing), lean: -0.12 * swing, back: [2.5 + grip * 0.35, 2.8 + grip * 0.2], front: [2.5 - grip * 0.35, 2.8 - grip * 0.2], legBack: [1.3 * swing + grip * 0.4, -0.3 * swing], legFront: [1.3 * swing - grip * 0.4, -0.3 * swing] });
      } else {
        const over = ease(clamp(b - 19));
        person(ctx, lerp(wall(high), rim + 10 * s, over), lerp(high, stand, clamp(over * 1.5)), s, jumper, { back: [lerp(2.5, 0.2, over), lerp(2.8, 0.3, over)], front: [lerp(2.5, 0.3, over), lerp(2.8, 0.4, over)], legBack: [lerp(1.3, -0.08, over), lerp(-0.3, 0, over)], legFront: [lerp(1.3, 0.1, over), lerp(-0.3, 0, over)] });
      }
      ctx.fillStyle = C.stoneDark; ctx.beginPath(); ctx.roundRect(tip - 4 * s, topR, 62 * s, 5.5 * s, 2); ctx.fill();
      line(ctx, C.stoneDark, 2.5 * s, [tip + 12 * s, topR + 5 * s], [rim + 2 * s, topR + 24 * s]);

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

      // Pines at the left edge, partly off the screen. The skydiver walks off behind them.
      const pine = (x: number, tall: number, light: string, dark: string) => {
        const base = ground(Math.max(0, x)) + 3 * s, sway = Math.sin(t * 0.9 + x) * 0.012 * tall;
        ctx.fillStyle = '#6b4a35'; ctx.fillRect(x - 2.6 * s, base - tall * 0.2, 5.2 * s, tall * 0.2);
        for (let i = 0; i < 4; i += 1) {
          const foot = base - tall * (0.13 + i * 0.2), peak = foot - tall * 0.34, half = tall * (0.25 - i * 0.045), lean = (sway * (i + 1)) / 4;
          ctx.fillStyle = light; ctx.beginPath(); ctx.moveTo(x + lean * 1.3, peak); ctx.lineTo(x + half + lean, foot); ctx.quadraticCurveTo(x + lean, foot + tall * 0.045, x - half + lean, foot); ctx.fill();
          ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(x + lean * 1.3, peak); ctx.lineTo(x - half + lean, foot); ctx.quadraticCurveTo(x - half * 0.4 + lean, foot + tall * 0.035, x - half * 0.15 + lean, foot + tall * 0.02); ctx.fill();
        }
      };
      pine(sideL * 0.13, 112 * s, '#6f8360', '#5d6f4e');
      pine(sideL * -0.01, 92 * s, '#5d6f4e', '#46573a');
      pine(sideL * 0.25, 68 * s, '#5d6f4e', '#46573a');

      // Traveler near the edge of the left rock, with a camping backpack, photographing the birds
      const tx = sideL * 0.8, tall = 1.2 * s, ty = ground(tx) - 19 * tall, shot = t % 6, raise = ease(clamp(shot / 0.5)) * (1 - ease(clamp((shot - 4.6) / 0.5)));
      const box = (color: string, x: number, y: number, bw: number, bh: number, round = 1.5) => { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, bw, bh, round); ctx.fill(); };
      ctx.save(); ctx.translate(tx, ty); ctx.scale(tall, tall); ctx.rotate(-0.06 * raise);
      box('#5d6f4e', -15.5, -21, 11.5, 20, 3.5); box('#46573a', -17.5, -13, 5, 9, 2); box('#46573a', -15.5, -17, 11.5, 2, 0);
      box(C.sand, -17, -25.5, 13.5, 5, 2.5); box('#f6c667', -16, -1.5, 12, 4, 2);
      ctx.restore();
      person(ctx, tx, ty, tall, { shirt: C.stone, legs: '#6b5a48', skin: '#d9a47c', hair: '#5a3420' }, { lean: -0.06 * raise, back: [lerp(0.5, 1.3, raise), lerp(1.4, 2.7, raise)], front: [lerp(0.6, 1.45, raise), lerp(1.5, 2.75, raise)], legBack: [-0.16, -0.05], legFront: [0.2, 0.05] });
      ctx.save(); ctx.translate(tx, ty); ctx.scale(tall, tall); ctx.rotate(-0.06 * raise);
      box(C.sand, -4.6, -30.5, 9.6, 5, 2.5); box(C.sand, -7.5, -26.6, 16, 1.9, 1);
      const camX = lerp(8, 5.2, raise), camY = lerp(-13, -23.6, raise);
      box(C.ink, camX, camY, 6.5, 5, 1); box(C.ink, camX + 6, camY + 0.8, 3.6, 3.4, 0.8); box(C.water, camX + 9.2, camY + 1.2, 0.9, 2.6, 0.4);
      const flash = Math.max(...[1.6, 3.4].map((at) => clamp(1 - Math.abs(shot - at) / 0.14)));
      if (flash > 0) {
        ctx.globalAlpha = flash; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#f6c667'; ctx.lineWidth = 0.7; ctx.beginPath();
        for (let i = 0; i < 16; i += 1) { const a = (i / 16) * Math.PI * 2, q = i % 2 ? 2.6 : 7; ctx.lineTo(camX + 11 + Math.cos(a) * q, camY + 1 + Math.sin(a) * q); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      // Kayaker, paddling back and forth under the bridge and partly behind the waves
      const lap = t * 0.09, kx = lerp(sideL * 1.35, w - sideR * 1.45, 0.5 - 0.5 * Math.cos(lap)), ky = water + 2 * s + Math.sin(t * 1.4) * 1.6 * s, kd = Math.sin(lap) >= 0 ? 1 : -1;
      const paddle = Math.sin(t * 2.6), hx = kx + kd * 10 * s, hy = ky - 12 * s;
      person(ctx, kx, ky - 3 * s, s * 0.88, { ...looks[2], shirt: C.stone, helmet: C.ink }, { flip: kd < 0, lean: 0.08, back: [1.1 + paddle * 0.4, 1.7], front: [1.3 - paddle * 0.4, 1.7], legBack: [1.5, 1.5], legFront: [1.5, 1.5] });
      line(ctx, C.ink, 1.8 * s, [hx - 20 * s, hy + paddle * 10 * s], [hx + 20 * s, hy - paddle * 10 * s]);
      for (const side of [-1, 1]) line(ctx, C.stone, 4.5 * s, [hx + side * 16 * s, hy - side * paddle * 8 * s], [hx + side * 21 * s, hy - side * paddle * 10.5 * s]);
      ctx.fillStyle = '#f6c667'; ctx.beginPath(); ctx.moveTo(kx - 36 * s, ky - 7 * s); ctx.quadraticCurveTo(kx, ky + 2 * s, kx + 36 * s, ky - 7 * s); ctx.quadraticCurveTo(kx, ky + 15 * s, kx - 36 * s, ky - 7 * s); ctx.fill();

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
      birdY = Math.max(introBottom + (small ? 66 : 34) * s, topL - 52 * s);
      draw();
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!visible) return;
      t += dt; draw();
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(host);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.intersectionRatio >= 0.3; }, { threshold: [0, 0.3] });
    seen.observe(canvas);
    document.fonts.ready.then(resize);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!calm) frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame); sizes.disconnect(); seen.disconnect();
    };
  }, []);

  return (
    <canvas ref={canvasRef} className="scene" aria-hidden="true" />
  );
}
