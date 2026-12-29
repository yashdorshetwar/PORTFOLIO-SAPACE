/** Small drawing kit for the opening scene. Angles are in radians: 0 points down, positive swings forward. */
export const COLORS = {
  peach: '#f0b79f',
  ink: '#16263a', stone: '#a3432a', stoneDark: '#833320', rock: '#bf6547', rockLight: '#d58c6e',
  sky: '#dfeaf5', far: '#c5d7e8', water: '#7fa8cd', deep: '#5f8cb6', white: '#ffffff', sand: '#e6cdb8',
};

type Ctx = CanvasRenderingContext2D;
type Joint = readonly [number, number];
export type Look = { shirt: string; legs: string; skin: string; hair: string; helmet?: string; pack?: string };
type Pose = { rot?: number; flip?: boolean; back: Joint; front: Joint; legBack: Joint; legFront: Joint; lean?: number };

const tip = (x: number, y: number, angle: number, length: number): Joint => [x + Math.sin(angle) * length, y + Math.cos(angle) * length];

export function line(ctx: Ctx, color: string, width: number, ...points: Joint[]) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}

/** Draws a person whose hips sit at (x, y). Standing height is about 44 units. */
export function person(ctx: Ctx, x: number, y: number, s: number, look: Look, pose: Pose) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(pose.rot ?? 0); ctx.scale(pose.flip ? -s : s, s);
  const limb = (from: Joint, [a, b]: Joint, length: number, color: string, width: number, end: string) => {
    const mid = tip(from[0], from[1], a, length);
    const last = tip(mid[0], mid[1], b, length);
    line(ctx, color, width, from, mid, last);
    line(ctx, end, width * 0.95, last, last);
  };
  ctx.rotate(pose.lean ?? 0);
  const shoulder: Joint = [0, -14];
  limb(shoulder, pose.back, 7, look.shirt, 3, look.skin);
  limb([0, 0], pose.legBack, 9, look.legs, 4, COLORS.ink);
  if (look.pack) { ctx.fillStyle = look.pack; ctx.beginPath(); ctx.roundRect(-10, -18, 7, 14, 3); ctx.fill(); }
  ctx.fillStyle = look.shirt; ctx.beginPath(); ctx.roundRect(-4.5, -18, 9, 20, 4); ctx.fill();
  limb([0, 0], pose.legFront, 9, look.legs, 4, COLORS.ink);
  limb(shoulder, pose.front, 7, look.shirt, 3, look.skin);
  ctx.fillStyle = look.skin; ctx.beginPath(); ctx.arc(0.6, -23, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = look.helmet ?? look.hair;
  ctx.beginPath(); ctx.arc(0, -24.2, look.helmet ? 5 : 4.6, Math.PI * 0.85, Math.PI * (look.helmet ? 2.05 : 1.95)); ctx.fill();
  ctx.restore();
}

export const walkPose = (phase: number, flip: boolean): Pose => {
  const k = Math.sin(phase);
  return { flip, back: [-k * 0.6, -k * 0.6 + 0.35], front: [k * 0.6, k * 0.6 + 0.35], legBack: [-k * 0.5, -k * 0.5 - 0.15], legFront: [k * 0.5, k * 0.5 - 0.15] };
};

/** Striped fabric wing, used by the skydiver and the paraglider. */
export function wing(ctx: Ctx, x: number, y: number, s: number, span: number, rise: number, tilt: number, colors: string[], bottom: number) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  const cells = 8;
  const at = (i: number): Joint => {
    const a = (i / cells - 0.5) * Math.PI * 0.86;
    return [Math.sin(a) * span, -Math.cos(a) * rise];
  };
  for (let i = 0; i <= cells; i += 2) { const [px, py] = at(i); line(ctx, 'rgba(22, 38, 58, 0.45)', 0.7, [px, py], [px < 0 ? -2 : 2, bottom]); }
  for (let i = 0; i < cells; i += 1) {
    const [ax, ay] = at(i), [bx, by] = at(i + 1);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax * 1.06, ay - 9); ctx.lineTo(bx * 1.06, by - 9); ctx.lineTo(bx, by); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
