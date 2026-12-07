/**
 * Time-keyed pose track library for Comic Andy.
 * Each act computes pose overrides { oL, oR, wL, wR, fold, tuck, up, yaw, lean, sit, dangle, rot, headX, headY, prop, headProp, balls, bpm }.
 */

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function aimArmToPoint(posX, posYScreen, charHeight, tx, ty) {
  const shY = posYScreen - charHeight * 0.72;
  const dx = tx - posX;
  const dy = ty - shY;
  const isRight = dx >= 0;
  // Angle from straight down (0 deg = down, 90 deg = horizontal out, 180 deg = up)
  const rawDeg = (Math.atan2(Math.abs(dx), dy) * 180) / Math.PI;
  const s = clamp(rawDeg, 18, 165);
  return { isRight, s, e: -6, r: 0, yaw: clamp(dx / 280, -1, 1) };
}

export const ACTS = {
  wave: {
    dur: 3.0,
    loop: false,
    eval(t, w) {
      const ph = t * 6.8;
      return {
        oL: { w, s: 146 + Math.sin(ph) * 3, e: -4 + Math.sin(ph - 0.4) * 16, r: Math.sin(ph - 0.8) * 6 },
        oR: { w: w * 0.35, s: 10, e: -10, r: 0 },
        lean: (-2 + Math.sin(ph) * 1.2) * w,
        headX: -0.18 * w,
        lookTX: 0,
        lookTY: 0,
      };
    },
  },
  waveHello: {
    dur: 2.2,
    loop: false,
    eval(t, w) {
      const ph = t * 7.4;
      return {
        oL: { w, s: 148 + Math.sin(ph) * 3, e: -6 + Math.sin(ph - 0.4) * 18, r: Math.sin(ph - 0.8) * 7 },
        oR: { w: w * 0.35, s: 12, e: -12, r: 0 },
        lean: (-2.5 + Math.sin(ph) * 1.4) * w,
        headX: -0.2 * w,
        lookTX: 0,
        lookTY: -0.1,
      };
    },
  },
  bow: {
    dur: 1.6,
    loop: false,
    eval(t, w, u) {
      const k = Math.sin(Math.PI * clamp(u, 0, 1)) * w;
      return {
        lean: 14 * k,
        fold: 0.25 * k,
        oR: { w: k, s: 28, e: -108, r: -10 },
        oL: { w: k, s: 18, e: 12, r: 0 },
        lookTY: 0.6 * k,
      };
    },
  },
  thumbsUp: {
    dur: 1.8,
    loop: false,
    eval(t, w) {
      return {
        oR: { w, s: 94, e: -48, r: -18 },
        wL: 0.9 * w,
        yaw: 0.25 * w,
        lookTX: 0.2,
        lookTY: -0.1,
      };
    },
  },
  shrug: {
    dur: 1.4,
    loop: false,
    eval(t, w) {
      return {
        oL: { w, s: 58, e: -86, r: 22 },
        oR: { w, s: 58, e: -86, r: 22 },
        lean: -2 * w,
        headX: 0.45 * w,
        headY: -0.2 * w,
      };
    },
  },
  headScratch: {
    dur: 1.8,
    loop: false,
    eval(t, w) {
      return {
        oR: { w, s: 142, e: -115 + Math.sin(t * 10) * 8, r: -12 },
        wL: 0.85 * w,
        headX: -0.45 * w,
        headY: 0.15 * w,
      };
    },
  },
  powerPose: {
    dur: 2.2,
    loop: false,
    eval(t, w) {
      return { wL: w, wR: w, lean: -2 * w, fold: 0, lookTY: -0.15 };
    },
  },
  handshakeOffer: {
    dur: 2.0,
    loop: false,
    eval(t, w) {
      return {
        oR: { w, s: 64 + Math.sin(t * 4) * 4, e: -18, r: 10 },
        lean: 5 * w,
        yaw: 0.4 * w,
        lookTX: 0.5,
      };
    },
  },
  fistBump: {
    dur: 1.6,
    loop: false,
    eval(t, w, u) {
      const punch = Math.sin(Math.PI * clamp(u, 0, 1));
      return {
        oR: { w, s: 76 + 18 * punch, e: -28 + 20 * punch, r: 0 },
        wL: 0.7 * w,
        lean: 4 * punch * w,
        yaw: 0.35 * w,
      };
    },
  },
  pointAt: {
    dur: 1.8,
    loop: false,
    eval(t, w, u, ctx) {
      const tx = ctx.targetX ?? ctx.posX + 140;
      const ty = ctx.targetY ?? ctx.posYScreen - ctx.ch * 0.6;
      const aim = aimArmToPoint(ctx.posX, ctx.posYScreen, ctx.ch, tx, ty);
      const pulse = Math.sin(t * 8) * 3;
      const arm = { w, s: aim.s + pulse, e: aim.e, r: aim.r };
      return {
        ...(aim.isRight ? { oR: arm, wL: 0.6 * w } : { oL: arm, wR: 0.6 * w }),
        yaw: aim.yaw * w,
        lookTX: clamp(aim.yaw, -1, 1),
        lookTY: clamp((ty - (ctx.posYScreen - ctx.ch * 0.85)) / (ctx.vh * 0.35), -1, 1),
        prop: ctx.prop || '',
      };
    },
  },
  lookAround: {
    dur: 2.4,
    loop: false,
    eval(t, w) {
      const s = Math.sin(t * 2.2);
      return {
        wL: 0.4 * w,
        wR: 0.4 * w,
        yaw: s * 0.65 * w,
        lookTX: s * 0.9,
        lookTY: -0.15,
      };
    },
  },
  yawnStretch: {
    dur: 2.2,
    loop: false,
    eval(t, w, u) {
      const k = Math.sin(Math.PI * clamp(u, 0, 1)) * w;
      return {
        up: 0.92 * k,
        lean: -6 * k,
        headY: -0.6 * k,
        lookTY: -0.5,
      };
    },
  },
  checkWatch: {
    dur: 2.0,
    loop: false,
    eval(t, w) {
      return {
        oR: { w, s: 38, e: -124, r: 12 },
        wL: w,
        headX: 0.25 * w,
        headY: 0.45 * w,
        lookTX: 0.35,
        lookTY: 0.55,
      };
    },
  },
  footTap: {
    dur: 2.4,
    loop: true,
    eval(t, w) {
      return {
        oL: { w, s: 24, e: -95, r: 0 },
        oR: { w, s: 24, e: -95, r: 0 },
        fold: 0.14 * Math.abs(Math.sin(t * 9)) * w,
        yaw: -0.25 * w,
        lookTY: -0.1,
      };
    },
  },
  armsCrossedGrumpy: {
    dur: 1.6,
    loop: false,
    eval(t, w) {
      return {
        oL: { w, s: 28, e: -102, r: 0 },
        oR: { w, s: 28, e: -102, r: 0 },
        yaw: -0.8 * w,
        lean: -3 * w,
        lookTX: -0.9,
        lookTY: 0.1,
      };
    },
  },
  laugh: {
    dur: 1.8,
    loop: false,
    eval(t, w) {
      const bob = Math.sin(t * 18);
      return {
        oR: { w, s: 22, e: -94, r: 0 },
        oL: { w, s: 44, e: -18, r: 0 },
        lean: (-3 + bob * 3.5) * w,
        fold: (0.15 + Math.max(0, bob) * 0.15) * w,
        headY: -0.4 * w,
      };
    },
  },
  startle: {
    dur: 0.9,
    loop: false,
    eval(t, w, u) {
      const k = Math.sin(Math.PI * clamp(u, 0, 1)) * w;
      return {
        up: 0.95 * k,
        tuck: 0.6 * k,
        lean: -7 * k,
        lookTY: -0.3,
      };
    },
  },
  thumbTwiddle: {
    dur: 2.6,
    loop: true,
    eval(t, w) {
      return {
        sit: 1,
        oL: { w, s: 26, e: -68 + Math.sin(t * 10) * 6, r: 0 },
        oR: { w, s: 26, e: -68 - Math.sin(t * 10) * 6, r: 0 },
        lookTY: 0.4,
      };
    },
  },
  swingLegs: {
    dur: 2.8,
    loop: true,
    eval(t, w) {
      return {
        sit: 1,
        dangle: 1.2 * w,
        lean: Math.sin(t * 1.5) * 2 * w,
      };
    },
  },
  tieShoe: {
    dur: 2.2,
    loop: false,
    eval(t, w) {
      return {
        fold: 1.2 * w,
        lean: 12 * w,
        oL: { w, s: 28, e: -22 + Math.sin(t * 8) * 10, r: 0 },
        oR: { w, s: 28, e: -22 - Math.sin(t * 8) * 10, r: 0 },
        lookTY: 0.9,
      };
    },
  },
  juggle: {
    dur: 2.8,
    loop: false,
    eval(t, w) {
      return {
        oL: { w, s: 52, e: -62 + Math.sin(t * 7.6) * 18, r: 10 },
        oR: { w, s: 52, e: -62 - Math.sin(t * 7.6) * 18, r: 10 },
        balls: w > 0.2,
        lookTY: -0.45,
      };
    },
  },
  dance: {
    dur: 4.0,
    loop: true,
    eval(t, w, u, ctx) {
      const bpm = ctx.bpm || 100;
      const beat = t * (bpm / 60) * Math.PI + (ctx.phase || 0);
      const b = Math.sin(beat);
      return {
        oL: { w, s: 46 + b * 24, e: -58 + Math.cos(beat) * 22, r: 0 },
        oR: { w, s: 46 - b * 24, e: -58 - Math.cos(beat) * 22, r: 0 },
        fold: Math.max(0, Math.sin(beat * 2)) * 0.28 * w,
        lean: b * 4 * w,
        yaw: Math.cos(beat) * 0.3 * w,
        headProp: 'headphones',
      };
    },
  },
  headphonesBob: {
    dur: 3.0,
    loop: true,
    eval(t, w, u, ctx) {
      const bpm = ctx.bpm || 100;
      const beat = t * (bpm / 60) * Math.PI + (ctx.phase || 0);
      return {
        wL: 0.7 * w,
        wR: 0.7 * w,
        fold: Math.max(0, Math.sin(beat * 2)) * 0.16 * w,
        headY: Math.sin(beat * 2) * 0.25 * w,
        headProp: 'headphones',
      };
    },
  },
  backflip: {
    dur: 0.85,
    loop: false,
    eval(t, w, u) {
      const p = clamp(u, 0, 1);
      const s = p * p * (3 - 2 * p);
      return {
        rot: 360 * s * w,
        tuck: 1.4 * Math.sin(Math.PI * p) * w,
        up: 0.4 * w,
        jumpArc: Math.sin(Math.PI * p),
      };
    },
  },
  handstand: {
    dur: 1.5,
    loop: false,
    eval(t, w, u) {
      const k = Math.sin(Math.PI * clamp(u, 0, 1)) * w;
      return {
        rot: 180 * k,
        up: 0.9 * k,
        tuck: 0.2 * k,
      };
    },
  },
  superheroPose: {
    dur: 2.2,
    loop: false,
    eval(t, w) {
      return {
        wL: w,
        wR: w,
        lean: -5 * w,
        yaw: -0.2 * w,
        lookTX: 0.25,
        lookTY: -0.25,
      };
    },
  },
  mimicCall: {
    dur: 2.4,
    loop: false,
    eval(t, w) {
      return {
        oR: { w, s: 24, e: -146, r: 0 },
        wL: 0.7 * w,
        prop: 'phone',
        headX: 0.3 * w,
        lookTX: 0.3,
      };
    },
  },
  pickedUpDangle: {
    dur: 999,
    loop: true,
    eval(t, w, u, ctx) {
      const vx = clamp(ctx.dragVx || 0, -25, 25);
      return {
        dangle: 1.5 * w,
        tuck: 0.3 * w,
        up: 0.75 * w,
        rot: -vx * 0.9 * w,
        lean: Math.sin(t * 5) * 3 * w,
        lookTY: 0.6,
      };
    },
  },
  phone: {
    dur: 6.5,
    loop: false,
    eval(t, w) {
      return { oR: { w, s: 15, e: -150, r: 0 }, prop: 'phone', lookTX: 0.1, lookTY: 0.45 };
    },
  },
  draw: {
    dur: 6.5,
    loop: false,
    eval(t, w) {
      return {
        oR: { w, s: 40 + Math.sin(t * 7) * 4, e: -64 + Math.sin(t * 7) * 14, r: Math.sin(t * 7) * 6 },
        prop: 'pencil',
        lookTX: 0.7,
        lookTY: 0.5,
      };
    },
  },
  write: {
    dur: 40,
    loop: false,
    eval(t, w) {
      return {
        sit: 1,
        oR: { w, s: 20 + Math.sin(t * 10) * 3, e: -100 + Math.sin(t * 10) * 8, r: 0 },
        prop: 'pen',
        book: true,
        lookTX: 0,
        lookTY: 0.9,
      };
    },
  },
};

export function evalAct(name, elapsed, dur, ctx = {}) {
  const act = ACTS[name];
  if (!act) return null;
  const total = dur || act.dur || 2;
  const u = act.loop ? (elapsed % total) / total : clamp(elapsed / total, 0, 1);
  const fade = act.loop ? clamp(elapsed / 0.22, 0, 1) : clamp(elapsed / 0.2, 0, 1) * clamp((total - elapsed) / 0.22, 0, 1);
  return act.eval(elapsed, fade, u, ctx);
}
