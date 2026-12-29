import { useEffect, useRef, useState } from 'react';

/**
 * People crossing a plaza, watched by a small tracker. People near the counting line
 * (or the pointer) get a box and an id, and each crossing is counted. It is a drawing
 * that nods to the CCTV People Counter project, not the project's real output.
 */
type Walker = {
  id: number; x: number; y: number; dir: 1 | -1; speed: number; drift: number;
  phase: number; shirt: string; legs: string; skin: string; hair: string; pack?: string; you?: boolean;
};

const SHIRTS = ['#b5432a', '#fbf3e2', '#17324d', '#2f6b55', '#e9e3f5', '#0d1826'];
const LEGS = ['#0d1826', '#2b3c50', '#d9c7a4', '#5a3a2c'];
const SKIN = ['#8d5a3b', '#c98f66', '#e6b890', '#5f3b27'];
const HAIR = ['#1b1210', '#3a2417', '#0d1826', '#7a4a24'];
const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

function makeWalker(id: number, w: number, h: number, you = false): Walker {
  return {
    id, you,
    x: Math.random() * w,
    y: 40 + Math.random() * (h - 60),
    dir: Math.random() < 0.5 ? 1 : -1,
    speed: 16 + Math.random() * 20,
    drift: (Math.random() - 0.5) * 6,
    phase: Math.random() * Math.PI * 2,
    shirt: you ? '#0d1826' : pick(SHIRTS),
    legs: you ? '#e8dcc3' : pick(LEGS),
    skin: pick(SKIN),
    hair: pick(HAIR),
    pack: you ? '#f28c1b' : undefined,
  };
}

function drawWalker(ctx: CanvasRenderingContext2D, p: Walker, s: number) {
  const swing = Math.sin(p.phase);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(s * p.dir, s);
  ctx.lineCap = 'round';

  // Long low-sun shadow, always falling to the same side.
  ctx.save();
  ctx.scale(p.dir, 1);
  ctx.fillStyle = 'rgba(13, 24, 38, 0.2)';
  ctx.beginPath();
  ctx.ellipse(19, 2, 21, 3.2, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const limb = (color: string, width: number, x1: number, y1: number, x2: number, y2: number) => {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  };
  limb(p.skin, 2.6, 0, -29, -swing * 6, -18);
  limb(p.legs, 4, 0, -17, -swing * 6.5, -1);
  limb(p.legs, 4, 0, -17, swing * 6.5, -1);
  if (p.pack) { ctx.fillStyle = p.pack; ctx.beginPath(); ctx.roundRect(-9, -32, 7, 13, 3); ctx.fill(); }
  ctx.fillStyle = p.shirt;
  ctx.beginPath(); ctx.roundRect(-4.5, -33, 9, 17, 4); ctx.fill();
  limb(p.shirt, 3, 0, -30, swing * 3, -25);
  limb(p.skin, 2.4, swing * 3, -25, swing * 6, -19);
  ctx.fillStyle = p.skin;
  ctx.beginPath(); ctx.arc(0.8, -38, 4.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.hair;
  ctx.beginPath(); ctx.arc(0, -39.2, 4.3, Math.PI * 0.8, Math.PI * 1.95); ctx.fill();
  ctx.restore();
}

export default function Crowd() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const host = canvas?.parentElement;
    if (!canvas || !ctx || !host) return;

    let w = 0, h = 0, scale = 1, count = 0, last = 0, frame = 0, visible = true;
    let walkers: Walker[] = [];
    let quiet: { l: number; r: number; t: number; b: number; textBottom: number }[] = [];
    const pointer = { x: -999, y: -999 };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const line = w * 0.5;
      ctx.strokeStyle = 'rgba(13, 24, 38, 0.55)'; ctx.lineWidth = 1.5; ctx.setLineDash([7, 8]);
      // The counting line breaks wherever it would cross small text.
      let from = 0;
      const gaps = quiet.filter((q) => line > q.l && line < q.r).sort((a, b) => a.t - b.t);
      for (const gap of [...gaps, { t: h, b: h, textBottom: h }]) {
        if (gap.t > from) { ctx.beginPath(); ctx.moveTo(line, from); ctx.lineTo(line, gap.t); ctx.stroke(); }
        from = gap.textBottom + 8;
      }
      ctx.setLineDash([]);
      walkers.sort((a, b) => a.y - b.y);
      ctx.font = `600 12px Archivo, sans-serif`;
      for (const p of walkers) {
        drawWalker(ctx, p, scale);
        const near = p.you || Math.abs(p.x - line) < 85 || Math.hypot(p.x - pointer.x, p.y - 20 - pointer.y) < 100;
        if (!near) continue;
        const bw = 25 * scale, bh = 50 * scale;
        ctx.strokeStyle = '#0d1826'; ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x - bw / 2, p.y - bh + 4, bw, bh);
        const label = p.you ? 'Yash' : `${p.id}`;
        const tw = ctx.measureText(label).width + 10;
        ctx.fillStyle = p.you ? '#f7b529' : '#0d1826';
        ctx.fillRect(p.x - bw / 2 - 0.75, p.y - bh - 13, tw, 17);
        ctx.fillStyle = p.you ? '#0d1826' : '#fff';
        ctx.fillText(label, p.x - bw / 2 + 4, p.y - bh);
      }
    };

    const resize = () => {
      const box = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const oldW = w, oldH = h;
      w = box.width; h = box.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scale = w < 600 ? 1 : 1.3;
      quiet = [...host.querySelectorAll('[data-quiet]')].map((el) => {
        const r = el.getBoundingClientRect();
        return { l: r.left - box.left - 24, r: r.right - box.left + 24, t: r.top - box.top - 4, b: r.bottom - box.top + 60 * scale, textBottom: r.bottom - box.top };
      });
      const target = Math.round(Math.min(34, Math.max(13, (w * h) / 36000)));
      if (walkers.length !== target) {
        walkers = Array.from({ length: target }, (_, i) => makeWalker(i + 1, w, h, i === 0));
        walkers[0].x = w * 0.2; walkers[0].y = h * 0.24; walkers[0].dir = 1;
      } else if (oldW) {
        walkers.forEach((p) => { p.x *= w / oldW; p.y *= h / oldH; });
      }
      // Nobody starts on top of the small text.
      walkers.forEach((p) => quiet.forEach((q) => {
        if (p.x > q.l && p.x < q.r && p.y > q.t && p.y < q.b) p.y = Math.max(50, q.t - Math.random() * 120);
      }));
      draw();
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (pausedRef.current || !visible) return;
      const line = w * 0.5;
      for (const p of walkers) {
        const before = p.x;
        p.x += p.dir * p.speed * dt;
        p.y += p.drift * dt;
        p.phase += p.speed * dt * 0.24;
        // Step around the small text so it stays easy to read.
        for (const q of quiet) {
          const ahead = p.x + p.dir * 70;
          if (ahead > q.l && ahead < q.r && p.y > q.t && p.y < q.b) {
            p.y += (p.y - q.t < q.b - p.y || q.b > h - 20 ? -1 : 1) * 46 * dt;
          }
        }
        if ((before < line) !== (p.x < line)) {
          count += 1;
          if (countRef.current) countRef.current.textContent = String(count);
        }
        if (p.x > w + 40) p.x = -40;
        if (p.x < -40) p.x = w + 40;
        if (p.y < 46) p.drift = Math.abs(p.drift);
        if (p.y > h - 8) p.drift = -Math.abs(p.drift);
      }
      draw();
    };

    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left; pointer.y = e.clientY - box.top;
      if (pausedRef.current) draw();
    };
    const leave = () => { pointer.x = -999; };

    const sizes = new ResizeObserver(resize);
    sizes.observe(host);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    seen.observe(canvas);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    document.fonts.ready.then(resize);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame); sizes.disconnect(); seen.disconnect();
      host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="crowd" aria-hidden="true" />
      <p className="counter" data-quiet>
        <span aria-hidden="true">People counted: <span ref={countRef} className="count">0</span></span>
        <button type="button" onClick={() => setPaused((value) => !value)}>
          {paused ? 'Start people' : 'Pause people'}
        </button>
      </p>
    </>
  );
}
