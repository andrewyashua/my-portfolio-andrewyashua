import rig from './rig.json';
import { buildRig } from './buildRig';
import { ACTS, evalAct } from './acts';
import { createProps } from './props';
import { createCueManager } from './cues';
import { createBubbleManager } from './bubble';
import {
  FEATURES,
  TIMINGS,
  CUE_PRIORITY,
  SOCIAL_HOST_MAP,
  SEASONS,
  BIRTHDAY,
  QUIPS,
  IDLE_ACT_WEIGHTS,
} from './config';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (t) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};
const lerp = (a, b, t) => a + (b - a) * t;

function tf(el, x, y, r, sx = 1, sy = 1) {
  if (!el) return;
  el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
}

function rotv(x, y, deg) {
  const a = (deg * Math.PI) / 180;
  const s = Math.sin(a);
  const c = Math.cos(a);
  return { x: x * c - y * s, y: x * s + y * c };
}

function bez(S, C, E, u) {
  const a = (1 - u) * (1 - u);
  const b = 2 * (1 - u) * u;
  const c = u * u;
  return { x: a * S.x + b * C.x + c * E.x, y: a * S.y + b * C.y + c * E.y };
}

function matchDateRange(mmdd, from, to) {
  if (from <= to) return mmdd >= from && mmdd <= to;
  return mmdd >= from || mmdd <= to;
}

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/**
 * Creates a framework-independent Comic Andy engine instance.
 */
export function createAndy({
  stage,
  shadow,
  thread,
  popEl,
  zzzEl,
  bubbleEl,
  bubbleTextEl,
  liveEl,
  getScroll = () => window.scrollY || 0,
  getPads = () => [],
  reducedMotion = false,
  assetBase = '/andy',
  debug = false,
  onForget = () => {},
}) {
  const [RIG_W, RIG_H] = rig.size;
  const [ANCHOR_X] = rig.anchor;
  const THIGH = rig.legLengths.thigh;
  const SHIN = rig.legLengths.shin;
  const SEAT = rig.seatY;
  const HAND = rig.handReach;

  const J = buildRig(stage, assetBase);
  const PR = createProps(J);

  // Web Audio synthesizer (off until enabled)
  let ac = null;
  let soundOn = false;
  const ensureCtx = () => {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) ac = new C();
    }
    return ac;
  };
  const tone = (freq, to, dur, type, vol) => {
    if (!soundOn || document.hidden || !ensureCtx()) return;
    const n = ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, n);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), n + dur);
    g.gain.setValueAtTime(vol || 0.2, n);
    g.gain.exponentialRampToValueAtTime(0.0001, n + dur);
    o.connect(g);
    g.connect(ac.destination);
    o.start(n);
    o.stop(n + dur + 0.02);
  };
  const noise = (dur, f0, f1, vol) => {
    if (!soundOn || document.hidden || !ensureCtx()) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = ac.createBufferSource();
    const f = ac.createBiquadFilter();
    const g = ac.createGain();
    const n = ac.currentTime;
    s.buffer = buf;
    f.type = 'bandpass';
    f.Q.value = 3;
    f.frequency.setValueAtTime(f0, n);
    f.frequency.exponentialRampToValueAtTime(f1, n + dur);
    g.gain.value = vol || 0.25;
    s.connect(f);
    f.connect(g);
    g.connect(ac.destination);
    s.start(n);
  };
  const sfx = {
    thud: (scale = 1) => {
      const v = clamp(0.25 + scale * 0.25, 0.15, 0.5);
      tone(150, 45, 0.22, 'sine', v);
      noise(0.08, 400, 120, v * 0.25);
    },
    step: () => tone(190, 120, 0.04, 'triangle', 0.06),
    boing: () => tone(220, 520, 0.16, 'triangle', 0.18),
    thwip: () => noise(0.2, 900, 4200, 0.22),
    pop: () => tone(520, 880, 0.09, 'square', 0.08),
    bubblePop: () => tone(640, 920, 0.05, 'sine', 0.05),
    huh: () => tone(300, 180, 0.2, 'sawtooth', 0.08),
    snore: () => tone(110, 85, 0.35, 'sine', 0.03),
    tada: () => {
      tone(440, 554, 0.12, 'triangle', 0.12);
      setTimeout(() => tone(659, 880, 0.22, 'triangle', 0.14), 110);
    },
  };

  const bubble = createBubbleManager({
    bubbleEl,
    textEl: bubbleTextEl,
    liveEl,
    onPopSound: () => {
      if (FEATURES.ambientSound) sfx.bubblePop();
    },
  });

  // Pose state
  const S = { eyeX: 0, eyeY: 0, headX: 0, headY: 0, blink: 0 };
  let activeHandProp = '';
  let activeHeadProp = '';
  let activeBook = false;
  let activeBalls = false;

  function pose(P) {
    const t = P.t || 0;
    const breathe = Math.sin(t * 1.7);
    const shift = Math.sin(t * 0.55);
    const calm = 1 - clamp(((P.fold || 0) + (P.tuck || 0) + (P.up || 0)) * 1.5, 0, 1);

    const liftL = (P.fold || 0) + (P.tuck || 0) + Math.max(0, shift) * 0.1 * calm;
    const liftR = (P.fold || 0) + (P.tuck || 0) + Math.max(0, -shift) * 0.1 * calm;
    const rise = [0, 0];
    const sit = P.sit || 0;

    const walk = P.walk;
    const walkAmp = walk ? clamp(walk.amp || 0, 0, 1) : 0;
    const walkPh = walk ? walk.phase || 0 : 0;
    const walkBob = walkAmp > 0.01 ? -Math.abs(Math.sin(walkPh)) * 4.5 * walkAmp : 0;

    function leg(i, hip, knee, ankle, thigh, shin, lift, sgn) {
      const sy1 = lerp(clamp(1 - 0.17 * lift, 0.55, 1), 0.42, sit);
      const sy2 = clamp(1 - 0.13 * lift, 0.6, 1);
      const dangPhase = t * 2.1 + (sgn > 0 ? 0 : 2.2);
      const dang = Math.sin(dangPhase) * (13 * sit + 5.5 * (P.dangle || 0));
      const dangKnee = (P.dangle || 0) * (10 + Math.cos(dangPhase) * 6);
      const wStride = Math.sin(walkPh + (sgn > 0 ? 0 : Math.PI)) * walkAmp;
      const wKnee = Math.max(0, -Math.cos(walkPh + (sgn > 0 ? 0 : Math.PI))) * 22 * walkAmp;
      const wAnkle = Math.sin(walkPh + (sgn > 0 ? 0.5 : Math.PI + 0.5)) * 10 * walkAmp;
      tf(
        hip,
        0,
        0,
        lerp(sgn * (2 + shift * 1.1 * calm + 6 * ((P.fold || 0) + (P.tuck || 0))), sgn * 12, sit) + wStride * 16,
        1,
        1
      );
      if (thigh) thigh.style.transform = `scale(1,${sy1.toFixed(3)})`;
      tf(
        knee,
        0,
        -(1 - sy1) * THIGH,
        lerp(sgn * (4 + 17 * lift), sgn * 6, sit) + dang + (sgn > 0 ? -1 : 1) * dangKnee + wKnee,
        1,
        1
      );
      if (shin) shin.style.transform = `scale(1,${sy2.toFixed(3)})`;
      tf(
        ankle,
        0,
        -(1 - sy2) * SHIN,
        lerp(-sgn * (7 + 12 * lift), -sgn * 2, sit) - dang * 0.5 + wAnkle,
        1,
        1
      );
      rise[i] = (1 - sy1) * THIGH + (1 - sy2) * SHIN;
    }
    leg(0, J.hipL, J.kneeL, J.ankleL, J.thighL, J.shinL, liftL, 1);
    leg(1, J.hipR, J.kneeR, J.ankleR, J.thighR, J.shinR, liftR, -1);

    function arm(sh, el, wr, sgn, w, p, up, ph, o) {
      const sway = (2.6 + Math.sin(t * 0.9 + ph) * 2.1 + breathe * 1.4) * calm;
      const wArm = Math.sin(walkPh + (sgn > 0 ? Math.PI : 0)) * 16 * walkAmp;
      const wElb = -8 * walkAmp + Math.sin(walkPh + (sgn > 0 ? Math.PI - 0.4 : -0.4)) * 8 * walkAmp;
      const pa = 60 + Math.sin(t * 6 + ph) * 3;
      let s = lerp(lerp(lerp(sway + wArm, 26, w || 0), pa, p || 0), 128, up || 0);
      let e = lerp(lerp(lerp(-(9 + Math.sin(t * 1.1 + ph) * 4.5 * calm) + wElb, -82, w || 0), -5, p || 0), -22, up || 0);
      let r = lerp(Math.sin(t * 1.3 + ph) * 4 * calm, -14, w || 0) - 4 * (p || 0) * Math.sin(t * 6);
      s = lerp(s, 20, sit);
      e = lerp(e, -22, sit);
      if (o && o.w > 0) {
        s = lerp(s, o.s, o.w);
        e = lerp(e, o.e, o.w);
        r = lerp(r, o.r || 0, o.w);
      }
      const raiseK = clamp(Math.abs(s) / 140, 0, 1);
      const bendK = Math.min(1, Math.abs(e) / 90);
      tf(sh, sgn * raiseK * 11, -raiseK * 4, sgn * s, 1, 1);
      tf(el, 0, -bendK * 5, sgn * e, 1, 1);
      tf(wr, 0, 0, sgn * r, 1, 1);
    }
    arm(J.shL, J.elL, J.wrL, 1, P.wL, P.pL, P.up, 0, P.oL);
    arm(J.shR, J.elR, J.wrR, -1, P.wR, P.pR, P.up, 1.3, P.oR);

    const bob = breathe * 3.0 * calm + walkBob;
    const twist =
      (P.lean || 0) +
      shift * 1.2 * calm +
      (P.yaw || 0) * 3.5 +
      Math.sin(t * 1.2) * 1.8 * sit +
      (P.peek || 0) * 4 +
      (P.sleep || 0) * 3 +
      Math.sin(t * 9) * 5 * (P.dizzy || 0);
    const sq = 1 + breathe * 0.013 * calm;
    tf(J.torso, 0, bob, twist, 1, sq);
    const headRot =
      -twist * 0.7 +
      (S.headX + (P.headX || 0)) * 9 +
      (P.yaw || 0) * 7 +
      (Math.sin(t * 0.8) * 1.8 + Math.sin(t * 1.45) * 0.9) * calm +
      (P.peek || 0) * 6 +
      (P.sleep || 0) * 17 +
      Math.sin(t * 8) * 6 * (P.dizzy || 0);
    tf(
      J.head,
      (S.headX + (P.headX || 0)) * 3 + (P.yaw || 0) * 7,
      (S.headY + (P.headY || 0)) * 4 - bob * 0.3 + (P.sleep || 0) * 8,
      headRot,
      1,
      1
    );

    const ex = S.eyeX * 3.4;
    const ey = S.eyeY * 2.1;
    if (J.irisL) J.irisL.style.transform = `translate(${ex.toFixed(2)}px,${ey.toFixed(2)}px)`;
    if (J.irisR) J.irisR.style.transform = `translate(${ex.toFixed(2)}px,${ey.toFixed(2)}px)`;
    const lidS = `scaleY(${Math.max(0.001, clamp(S.blink, 0, 1)).toFixed(3)})`;
    if (J.lidL) J.lidL.style.transform = lidS;
    if (J.lidR) J.lidR.style.transform = lidS;

    if (J.shR) J.shR.style.zIndex = P.prop || activeHandProp ? '3' : '';
    PR.showOnly(P.prop ?? activeHandProp, P.headProp ?? activeHeadProp, P.book ?? activeBook, P.balls ?? activeBalls);
    PR.updateJuggle(t);

    return Math.min(rise[0], rise[1]);
  }

  // Measurement state
  let vw = 0;
  let vh = 0;
  let k = 0.2;
  let pads = [];
  let padElements = [];

  function measureNow() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    const chPct = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--andy-ch')) || (vw >= 760 ? 30 : 25);
    k = (vh * chPct) / 100 / RIG_H;
    const sy = getScroll() || 0;
    const cw = RIG_W * k;

    padElements = Array.from(getPads() || []).filter((el) => el && el.isConnected);
    const measured = padElements
      .map((el) => {
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) return null;
        const cx = r.left + r.width / 2;
        const free = cx < vw / 2 ? 1 : -1;
        return {
          el,
          cx,
          top: r.top + sy + 4,
          bot: r.bottom + sy - 3,
          w: r.width,
          free,
          left: r.left,
          right: r.right,
          sitX: free > 0 ? r.right - cw * 0.3 : r.left + cw * 0.3,
          act: el.getAttribute('data-andy-act') || '',
        };
      })
      .filter(Boolean);

    measured.sort((a, b) => a.top - b.top);
    pads = measured;

    if (padResizeObserver) {
      padResizeObserver.disconnect();
      padResizeObserver.observe(document.body);
      for (const p of pads) padResizeObserver.observe(p.el);
    }
  }

  let measureRaf = 0;
  function scheduleMeasure() {
    if (measureRaf) return;
    measureRaf = requestAnimationFrame(() => {
      measureRaf = 0;
      measureNow();
    });
  }

  // State machine
  const st = {
    mode: 'air',
    cur: -1,
    pend: 0,
    t0: 0,
    from: { x: 0, y: 0 },
    dur: 0.9,
    fall: true,
    web: false,
    toX: null,
    toY: null,
    toSeat: false,
    toHang: false,
    hop: false,
    rk: '',
    anchor: null,
    manual: false,
    webA: null,
    hangA: null,
    hangRange: null,
    hangFx: 0,
    hangKind: '',
    release: false,
  };
  const pos = { x: 0, y: -999 };
  const G = { wL: 0, wR: 0, pL: 0, pR: 0, yaw: 0, tgt: [0, 0, 0, 0], tYaw: 0, next: 0, pointed: false };
  let sqY = 1;
  let lean = 0;
  let lastY = getScroll() || 0;
  let vel = 0;
  let sitK = 0;
  let sitting = false;
  let rot = 0;
  let hangT0 = 0;
  let lastActive = 0;
  let hangDone = false;
  let sleepK = 0;
  let dz = 0;
  let dzPop = false;
  let offX = 0;
  let landT = 0;
  let aw = 0;
  let peek = 0;
  let pinned = -1;
  let pinX = 0;
  let nextBlink = 1;
  let blinkStart = -9;
  let nextGlance = 0;
  let lookTX = 0;
  let lookTY = 0;
  const ptr = { x: -999, y: -999, t: -99, restAt: 0, lastX: -999, lastY: -999, speed: 0, type: 'mouse' };
  const t0 = performance.now();
  let last = t0;
  let suppressUntil = 0;
  let running = false;
  let paused = false;
  let calmMode = !!reducedMotion;
  let rafId = 0;
  let lastIdleFrame = 0;

  // Personality state
  let laneCardEl = null;
  let lanePointTarget = null;
  let laneInputFocus = false;
  let laneCaretPt = null;
  let dragging = false;
  let dragOffset = { x: 0, y: 0 };
  let dragVx = 0;
  let dragLastX = 0;
  let dragHoldTimer = 0;
  let longPressTimer = 0;
  const clickTimes = [];
  let spotifyTrack = null;
  let busySince = 0;
  let busyBubbleShown = false;
  let slowScrollStart = 0;
  let hiddenAt = 0;
  let lastIdleActAt = 0;
  const lastIdleActs = [];
  let nextIdleActGap = 7;
  let morningYawnDone = false;
  let impatientWatchDone = false;
  let impatientTapDone = false;
  let mailtoShown = false;
  let lastSnoreAt = 0;
  let labHeadProp = '';
  let labDateOverride = null;
  const usedQuips = new Set();
  const hoverElementCooldowns = new Map();
  let lastHoverGlobalAt = 0;
  let footerWaved = false;

  // Cue manager
  let cuePose = null;
  const cueMgr = createCueManager({
    canRun: () => st.mode !== 'air' && st.mode !== 'jump' && !dragging,
    onPreempt: () => {},
  });

  function currentDate() {
    if (labDateOverride) {
      const d = new Date(labDateOverride);
      if (!Number.isNaN(d.getTime())) return d;
    }
    return new Date();
  }

  function getSeasonalAndTimeHeadProp() {
    if (labHeadProp) return { prop: labHeadProp, night: false };
    const nowD = currentDate();
    const hour = nowD.getHours();
    const isNight = FEATURES.timeOfDay && (hour >= 22 || hour < 5);

    if (FEATURES.seasons) {
      const mm = String(nowD.getMonth() + 1).padStart(2, '0');
      const dd = String(nowD.getDate()).padStart(2, '0');
      const mmdd = `${mm}-${dd}`;
      if (BIRTHDAY) {
        const bFrom = typeof BIRTHDAY === 'string' ? BIRTHDAY : BIRTHDAY.from;
        const bTo = typeof BIRTHDAY === 'string' ? BIRTHDAY : BIRTHDAY.to;
        if (matchDateRange(mmdd, bFrom, bTo)) return { prop: 'partyHat', birthday: true, night: isNight };
      }
      for (const s of SEASONS) {
        if (matchDateRange(mmdd, s.from, s.to)) return { prop: s.prop, night: isNight };
      }
    }
    return { prop: '', night: isNight };
  }

  function playCueAct(id, opts = {}) {
    const actName = opts.act || id;
    const durMs = opts.dur ?? (ACTS[actName]?.dur || 2) * 1000;
    return cueMgr.cue(id, {
      priority: opts.priority ?? CUE_PRIORITY.AMBIENT,
      interruptible: opts.interruptible !== false,
      cooldown: opts.cooldown ?? 0,
      dur: durMs,
      restart: opts.restart,
      replaceSame: opts.replaceSame,
      run: (elapsed, dt, ctx) => {
        if (calmMode && actName !== 'pointAt') {
          cuePose = null;
          return true;
        }
        cuePose = evalAct(actName, elapsed, durMs / 1000, { ...ctx, ...opts });
      },
      onEnd: () => {
        cuePose = null;
        if (typeof opts.onEnd === 'function') opts.onEnd();
      },
    });
  }

  function spawnConfetti() {
    if (calmMode) return;
    const wrap = document.createElement('div');
    wrap.className = 'andy-confetti-wrap';
    document.body.appendChild(wrap);
    const colors = ['var(--amber, #ff7a1a)', 'var(--yellow, #ffd400)', 'var(--purple, #7c3aed)', 'var(--red, #e63946)', 'var(--paper, #f2ebe0)'];
    const sy = getScroll() || 0;
    const ox = pos.x;
    const oy = pos.y - sy - RIG_H * k * 0.6;
    for (let i = 0; i < 24; i++) {
      const p = document.createElement('div');
      p.className = 'andy-confetti-piece';
      p.style.left = `${ox}px`;
      p.style.top = `${oy}px`;
      p.style.background = colors[i % colors.length];
      wrap.appendChild(p);
      const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.3;
      const spd = 80 + Math.random() * 140;
      const dx = Math.cos(ang) * spd;
      const dy = Math.sin(ang) * spd - 60;
      if (p.animate) {
        p.animate(
          [
            { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
            { transform: `translate(${dx}px,${dy + 120}px) rotate(${Math.random() * 360}deg)`, opacity: 0 },
          ],
          { duration: 1100, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }
        );
      }
    }
    window.setTimeout(() => {
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    }, 1250);
  }

  const debugState = {
    G,
    st,
    pos,
    idleBoost: 0,
    hold: false,
    pinned: () => pinned,
    react: (kind) => reactStart(performance.now(), kind),
    pose: (o) => {
      const P = { t: 0, fold: 0, tuck: 0, up: 0, wL: 0, wR: 0, pL: 0, pR: 0, yaw: 0, lean: 0 };
      for (const q in o) P[q] = o[q];
      return pose(P);
    },
    cue: (id, opts) => playCueAct(id, opts),
    say: (text, opts) => bubble.say(text, opts),
    forget: () => {
      onForget();
      bubble.say("Okay, we've never met.", { priority: CUE_PRIORITY.SCENE, bypassBudget: true });
    },
    busy: (val) => setBusy(val),
    state: () => ({
      mode: st.mode,
      cur: st.cur,
      pinned,
      hangKind: st.hangKind,
      cue: cueMgr.getActive()?.id || null,
      sitting,
      sleeping: sleepK > 0.6,
      dragging,
      calmMode,
      perch: chosenPerch,
    }),
  };

  function setBusy(val) {
    if (!FEATURES.loadingBusy) return;
    if (val) {
      if (!busySince) busySince = performance.now();
    } else {
      busySince = 0;
      busyBubbleShown = false;
      if (cueMgr.getActive()?.id === 'loading-busy') cueMgr.clear(0);
    }
  }

  function target(i) {
    return pads[clamp(i, 0, pads.length - 1)];
  }

  function wantIndex(sy, cur) {
    if (sy < 30) return 0;
    let a = cur < 0 ? 0 : cur;
    while (a + 1 < pads.length && pads[a + 1].top - sy <= vh * 0.95) a++;
    while (a > 0 && pads[a].top - sy > vh * 0.95 + 24) a--;
    return a;
  }

  function startJump(now, from, to, fall, opt = {}) {
    st.mode = 'jump';
    st.t0 = now;
    st.from = { x: from.x, y: from.y };
    st.fall = !!fall;
    st.toX = to.x;
    st.toY = to.y;
    st.web = !!opt.web;
    st.hop = !!opt.hop;
    st.toSeat = !!opt.toSeat;
    st.toHang = !!opt.toHang;
    st.manual = !!opt.manual;
    const d = Math.abs(to.y - from.y) + Math.abs(to.x - from.x) * 0.5;
    st.dur = fall ? 0.85 : clamp((opt.dur || 0.55) + d / 2600, 0.45, 0.95);
  }

  function pickGesture(t) {
    let dir = 0;
    if (st.cur >= 0 && st.cur + 1 < pads.length) {
      dir = pads[st.cur + 1].cx > pads[st.cur].cx ? 1 : -1;
    }
    const r = Math.random();
    if (dir !== 0 && !G.pointed) {
      G.pointed = true;
      G.tgt = dir > 0 ? [1, 0, 0, 1] : [0, 1, 1, 0];
      G.tYaw = dir;
      lookTX = dir;
      lookTY = 0.5;
    } else if (r < 0.45) {
      G.tgt = [1, 1, 0, 0];
      G.tYaw = 0;
    } else if (r < 0.7) {
      const s = Math.random() < 0.5 ? 1 : -1;
      G.tgt = s > 0 ? [1, 0, 0, 1] : [0, 1, 1, 0];
      G.tYaw = s * 0.8;
      lookTX = s;
    } else {
      G.tgt = [0, 0, 0, 0];
      G.tYaw = 0;
    }
    G.next = t + 2.4 + Math.random() * 2.4;
  }

  function pop(x, y, text) {
    if (calmMode || !popEl) return;
    const words = ['Thud!', 'Bam!', 'Wham!', 'Pow!'];
    popEl.textContent = text || words[Math.floor(Math.random() * words.length)];
    const side = x < vw / 2 ? 1 : -1;
    popEl.style.left = `${clamp(x + side * 70, 40, vw - 120)}px`;
    popEl.style.top = `${y - 60}px`;
    if (popEl.animate) {
      popEl.animate(
        [
          { opacity: 0, transform: 'translate(-50%,0) scale(.3) rotate(-10deg)' },
          { opacity: 1, transform: 'translate(-50%,-6px) scale(1.15) rotate(-6deg)', offset: 0.25 },
          { opacity: 0, transform: 'translate(-50%,-34px) scale(1) rotate(-4deg)' },
        ],
        { duration: 650, easing: 'ease-out' }
      );
    }
  }

  function drawThread(ax, ay, bx, by, o) {
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.sqrt(dx * dx + dy * dy);
    const phi = (Math.atan2(dx, dy) * 180) / Math.PI;
    thread.style.height = `${len.toFixed(1)}px`;
    thread.style.transform = `translate3d(${ax.toFixed(1)}px,${ay.toFixed(1)}px,0) rotate(${(-phi).toFixed(2)}deg)`;
    thread.style.opacity = o;
  }

  function standPos(c) {
    return { x: lerp(c.cx + offX, c.sitX, sitK), y: c.top + sitK * (RIG_H - SEAT) * k };
  }

  function hangAnchor(c) {
    const g = c.free > 0;
    const sg = g ? 1 : -1;
    return { x: c.sitX - sg * HAND.x * k, y: c.top + 6 * k, gripL: g };
  }

  function hangPos(a, th) {
    const sg = a.gripL ? 1 : -1;
    const rho = (3 + 7 * Math.exp(-th * 0.6)) * Math.sin(th * 1.6) * sg;
    const v = rotv(sg * HAND.x * k, HAND.y * k, rho);
    return { x: a.x + v.x, y: a.y + v.y, rot: rho, gripL: a.gripL };
  }

  function refreshWord(sy) {
    if (st.hangKind !== 'word' || !st.hangRange || !st.hangA) return true;
    const wr = st.hangRange.getBoundingClientRect();
    if (!wr.width && !wr.height) return false;
    st.hangA.x = wr.left + st.hangFx * wr.width;
    st.hangA.y = wr.top + sy + wr.height * 0.18;
    return true;
  }

  function releaseTo(now, want) {
    const tw2 = target(want);
    const pm = pinned >= 0;
    st.hangKind = '';
    st.hangRange = null;
    st.release = false;
    startJump(now, pos, { x: pm ? pinX : tw2.cx, y: tw2.top }, false, { dur: 0.35, manual: pm });
    st.pend = want;
    sfx.huh();
  }

  function reactStart(now, kind) {
    st.mode = 'react';
    st.t0 = now;
    st.rk = kind;
    st.dur = kind === 'flip' ? 0.8 : 1.5;
    if (kind === 'flip') sfx.boing();
    else sfx.pop();
    pop(pos.x, pos.y - (getScroll() || 0), kind === 'flip' ? 'Hya!' : kind === 'flex' ? 'Flex!' : 'Hey!');
  }

  let chosenPerch = null;
  let coverFallback = false;
  let perchCache = null;
  let perchCacheAt = 0;
  let perchCacheEl = null;
  let perchCacheW = 0;
  let perchCacheH = 0;

  function rectsIntersect(a, b) {
    return a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
  }

  function getCoverObstacles(rootOverlay) {
    if (!rootOverlay) return [];
    const sel =
      'h1, h2, .comic-cover-tagline, .comic-cover-top-strip, .comic-cover-prompt-eyebrow, .comic-cover-prompt-sub, .comic-cover-input, .comic-cover-submit-btn, .comic-cover-skip-btn, .comic-cover-quick-skip, .comic-cover-prompt-burst, .torn-tape, .comic-path-title, .comic-path-btn, input, button, a';
    const els = rootOverlay.querySelectorAll(sel);
    const out = [];
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        out.push({ l: r.left - 10, r: r.right + 10, t: r.top - 10, b: r.bottom + 10 });
      }
    }
    return out;
  }

  function chooseCoverPerch(sy, nowMs = performance.now()) {
    if (!laneCardEl || !laneCardEl.isConnected) {
      chosenPerch = null;
      perchCache = null;
      perchCacheEl = null;
      if (coverFallback && typeof document !== 'undefined') {
        coverFallback = false;
        document.body.classList.remove('andy-cover-fallback');
      }
      return null;
    }

    if (
      perchCache &&
      perchCacheEl === laneCardEl &&
      perchCacheW === vw &&
      perchCacheH === vh &&
      nowMs - perchCacheAt < 350
    ) {
      chosenPerch = perchCache;
      return perchCache;
    }

    const torn = laneCardEl.querySelector('.comic-cover-prompt-torn, .comic-path-torn') || laneCardEl;
    const r = torn.getBoundingClientRect();
    const vvH = window.visualViewport ? window.visualViewport.height : vh;
    const kCover = k * (TIMINGS.coverScale || 0.72);
    const chC = RIG_H * kCover;
    const cwC = RIG_W * kCover;
    const seatedDrop = (RIG_H - SEAT) * kCover;
    const bw = Math.max(bubbleEl?.offsetWidth || 0, Math.min(280, vw - 20));
    const bh = Math.max(bubbleEl?.offsetHeight || 0, 56);
    const pad = 8;

    const rootOverlay = laneCardEl.closest('.comic-loader-overlay, [data-andy-lane-card]') || laneCardEl;
    const coverFrame = laneCardEl.closest('.comic-loader-cover') || torn;
    const fr = coverFrame.getBoundingClientRect();
    const obs = getCoverObstacles(rootOverlay);

    // Candidates in priority order (Section 4)
    const candidates = [
      { id: 'top-center', x: r.left + r.width * 0.5, edgeY: r.top + 4, sitting: true, bubbleSide: 'top' },
      { id: 'top-left-third', x: r.left + r.width * 0.30, edgeY: r.top + 4, sitting: true, bubbleSide: 'top' },
      { id: 'top-right-third', x: r.left + r.width * 0.70, edgeY: r.top + 4, sitting: true, bubbleSide: 'top' },
      { id: 'top-center-right-bub', x: r.left + r.width * 0.5, edgeY: r.top + 4, sitting: true, bubbleSide: 'right' },
      { id: 'top-center-left-bub', x: r.left + r.width * 0.5, edgeY: r.top + 4, sitting: true, bubbleSide: 'left' },
      { id: 'top-left-side-bub', x: r.left + r.width * 0.28, edgeY: r.top + 4, sitting: true, bubbleSide: 'right' },
      { id: 'top-right-side-bub', x: r.left + r.width * 0.72, edgeY: r.top + 4, sitting: true, bubbleSide: 'left' },
      { id: 'outside-right', x: fr.right + cwC * 0.72, edgeY: Math.min(vvH - 16, r.bottom), sitting: false, bubbleSide: 'top' },
      { id: 'outside-left', x: fr.left - cwC * 0.72, edgeY: Math.min(vvH - 16, r.bottom), sitting: false, bubbleSide: 'top' },
      { id: 'below-card', x: r.left + r.width * 0.5, edgeY: Math.min(vvH - 12, r.bottom + chC * 1.1), sitting: false, bubbleSide: 'top' },
    ];

    let picked = null;
    for (const cand of candidates) {
      const vyFeet = cand.edgeY + (cand.sitting ? seatedDrop : 0);
      const headTop = vyFeet - chC;
      // Body + raised wave arm box
      const bodyBox = {
        l: cand.x - cwC * 0.45,
        r: cand.x + cwC * 0.36,
        t: headTop,
        b: cand.sitting ? cand.edgeY + 6 : vyFeet,
      };
      // Bubble box
      let bx = clamp(cand.x - bw / 2, pad, vw - bw - pad);
      let by = headTop - bh - 18;
      if (cand.bubbleSide === 'left') {
        bx = cand.x - bw - 44;
        by = headTop;
      } else if (cand.bubbleSide === 'right') {
        bx = cand.x + 44;
        by = headTop;
      }
      const bubBox = { l: bx, r: bx + bw, t: by, b: by + bh };

      // Check viewport bounds
      if (
        bodyBox.l < pad ||
        bodyBox.r > vw - pad ||
        bodyBox.t < pad ||
        bodyBox.b > vvH - pad ||
        bubBox.l < pad ||
        bubBox.r > vw - pad ||
        bubBox.t < pad ||
        bubBox.b > vvH - pad
      ) {
        continue;
      }

      // Check obstacle intersections
      let hits = false;
      for (const o of obs) {
        if (rectsIntersect(bodyBox, o) || rectsIntersect(bubBox, o)) {
          hits = true;
          break;
        }
      }
      if (!hits) {
        picked = {
          id: cand.id,
          x: cand.x,
          y: vyFeet + sy,
          sitting: cand.sitting,
          bubbleSide: cand.bubbleSide,
        };
        break;
      }
    }

    if (!picked) {
      // Peep from behind the top edge of the torn card (e.g. mobile cover / narrow viewports)
      const peepX = clamp(r.left + r.width * 0.56, pad + cwC * 0.3, vw - pad - cwC * 0.3);
      const peepFeetY = r.top + chC * 0.58;
      if (r.top > 56 && peepFeetY - chC > 8) {
        picked = {
          id: 'peep-behind-card',
          x: peepX,
          y: peepFeetY + sy,
          sitting: false,
          bubbleSide: 'top',
          clipAtY: r.top + 6,
        };
      }
    }

    if (!picked) {
      chosenPerch = null;
      perchCache = null;
      perchCacheEl = laneCardEl;
      perchCacheW = vw;
      perchCacheH = vh;
      perchCacheAt = nowMs;
      if (!coverFallback && typeof document !== 'undefined') {
        coverFallback = true;
        document.body.classList.add('andy-cover-fallback');
      }
      return null;
    }

    if (coverFallback && typeof document !== 'undefined') {
      coverFallback = false;
      document.body.classList.remove('andy-cover-fallback');
    }
    chosenPerch = picked;
    perchCache = picked;
    perchCacheEl = laneCardEl;
    perchCacheW = vw;
    perchCacheH = vh;
    perchCacheAt = nowMs;
    return picked;
  }

  function pickIdleVarietyAct(isSitting) {
    const pool = IDLE_ACT_WEIGHTS.filter(
      (item) => (!item.sitOnly || isSitting) && !lastIdleActs.includes(item.act)
    );
    if (!pool.length) return 'lookAround';
    const total = pool.reduce((acc, item) => acc + item.weight, 0);
    let r = Math.random() * total;
    for (const item of pool) {
      r -= item.weight;
      if (r <= 0) {
        lastIdleActs.push(item.act);
        if (lastIdleActs.length > 2) lastIdleActs.shift();
        return item.act;
      }
    }
    return pool[0].act;
  }

  function frame(now) {
    if (!running) return;
    rafId = requestAnimationFrame(frame);

    if (paused || document.hidden || debugState.hold) return;

    const isSleepingIdle = st.mode === 'stand' && sleepK > 0.99 && !cueMgr.getActive();
    if ((isSleepingIdle || (calmMode && st.mode === 'stand' && !cueMgr.getActive())) && now - lastIdleFrame < 32) {
      return;
    }
    lastIdleFrame = now;

    const t = (now - t0) / 1000;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    const sy = getScroll() || 0;
    const dy = sy - lastY;
    lastY = sy;

    const suppressed = now < suppressUntil;
    if (suppressed) {
      vel = 0;
      lean += (0 - lean) * 0.25;
    } else {
      vel += (dy - vel) * 0.25;
      lean += (clamp(-vel * 0.05, -2.5, 2.5) - lean) * 0.15;
    }

    if (Math.abs(dy) > 0.4) {
      lastActive = t;
      impatientWatchDone = false;
      impatientTapDone = false;
    }
    if (!pads.length && !laneCardEl) return;

    const idle = t - lastActive + (debugState.idleBoost || 0);
    if (idle < 0.8) hangDone = false;

    const kEff = laneCardEl ? k * (TIMINGS.coverScale || 0.72) : k;
    const ch = RIG_H * kEff;
    const cwp = RIG_W * kEff;
    const env = getSeasonalAndTimeHeadProp();
    const sleepThreshold = laneCardEl ? TIMINGS.laneSleepAfter : env.night ? TIMINGS.nightSleepAfter : TIMINGS.sleepAfter;

    // Busy loading check
    if (busySince && now - busySince > TIMINGS.busyShowMs && !laneCardEl) {
      playCueAct('loading-busy', { priority: CUE_PRIORITY.AMBIENT + 5, act: 'thumbTwiddle', dur: 2000 });
      if (now - busySince > TIMINGS.busyBubbleMs && !busyBubbleShown) {
        busyBubbleShown = true;
        bubble.say('Loading…', { priority: 10 });
      }
    }

    let want = wantIndex(sy, st.cur >= 0 ? st.cur : 0);
    if (pinned >= 0) {
      const ptp = pads[pinned] ? pads[pinned].top - sy : -999;
      if (ptp < 0.45 * ch || ptp > vh - 6) pinned = -1;
      else want = pinned;
    }
    if ((st.mode === 'jump' && st.toHang) || st.mode === 'hang') {
      if (!refreshWord(sy) && st.mode === 'hang') st.release = true;
    }

    const P = {
      t,
      fold: 0,
      tuck: 0,
      up: 0,
      wL: 0,
      wR: 0,
      pL: 0,
      pR: 0,
      yaw: 0,
      lean,
      sit: 0,
      oL: null,
      oR: null,
      dangle: 0,
      sleep: 0,
      dizzy: 0,
      peek: 0,
      headX: 0,
      headY: 0,
      prop: '',
      headProp: env.prop,
      book: false,
      balls: false,
    };
    let planted = true;
    let stretch = 1;
    let squashX = 1;
    let rotNow = 0;
    let thr = 0;
    let prop = '';
    let webHand = false;
    const ground = target(st.mode === 'jump' ? st.pend : Math.max(st.cur, 0));

    if (st.mode === 'air') {
      if (laneCardEl) {
        const lp = chooseCoverPerch(sy, now);
        if (lp) {
          pos.x = lp.x;
          pos.y = lp.y;
          st.mode = 'stand';
          st.cur = 0;
          sitting = lp.sitting;
          sitK = lp.sitting ? 1 : 0;
        }
      } else {
        st.pend = want;
        const tg = target(want);
        pos.x = tg.cx;
        pos.y = sy - ch * 1.4;
        startJump(now, pos, { x: tg.cx, y: tg.top }, true);
      }
    }

    if (calmMode && st.mode !== 'stand' && !laneCardEl) {
      st.mode = 'stand';
      st.cur = want;
      const rt = target(want);
      pos.x = rt.cx;
      pos.y = rt.top;
    }

    const c = target(Math.max(st.cur, 0));
    const act = !laneCardEl && (st.mode === 'stand' || st.mode === 'land') ? c.act || '' : '';
    let actOn =
      act &&
      t - landT > 0.7 &&
      t - landT < (act === 'write' ? 999 : act === 'wave' ? 3.2 : 6.5) &&
      idle < 4.4 &&
      sitK < 0.2 + (act === 'write' ? 1 : 0);
    if (act === 'write' && st.mode === 'stand' && t - landT > 0.8 && !calmMode) {
      actOn = idle < 40;
    }

    // Main mode handling
    if (dragging) {
      planted = false;
      sitK = 0;
      const dp = evalAct('pickedUpDangle', t, 999, { dragVx });
      Object.assign(P, dp);
      rotNow = dp.rot || 0;
    } else if (laneCardEl && st.mode === 'stand') {
      const lp = chooseCoverPerch(sy, now);
      if (lp) {
        pos.x = lp.x;
        pos.y = lp.y;
        sitting = lp.sitting;
        sitK += ((sitting ? 1 : 0) - sitK) * (1 - Math.exp(-dt * 8));
        P.sit = sitK;
        if (lp.clipAtY != null) P.peek = 0.22;
      }
    } else if (st.mode === 'stand') {
      if (!calmMode) {
        sitting = idle > TIMINGS.sitAfter || (act === 'write' && actOn);
        if (idle < 0.8 && !(act === 'write' && actOn)) sitting = false;
      }
      sitK += ((sitting ? 1 : 0) - sitK) * (1 - Math.exp(-dt * (sitting ? 5 : 11)));
      if (sitK < 0.002) sitK = 0;
      const sp = standPos(c);
      pos.x = sp.x;
      pos.y = sp.y;
      P.sit = sitK;

      if (want !== st.cur && !calmMode) {
        sitting = false;
        cueMgr.clear(0);
        st.mode = 'crouch';
        st.t0 = now;
        st.pend = want;
      } else if (
        !calmMode &&
        sitting &&
        sitK > 0.97 &&
        idle > TIMINGS.hangStart &&
        idle < TIMINGS.hangEnd &&
        !hangDone &&
        act !== 'write' &&
        c.top - sy + 6 * k + HAND.y * k < vh - 6 &&
        c.top - sy > 0
      ) {
        hangDone = true;
        st.hangA = hangAnchor(c);
        st.hangKind = 'pad';
        st.hangRange = null;
        const hp0 = hangPos(st.hangA, 0);
        startJump(now, pos, { x: hp0.x, y: hp0.y }, false, { toHang: true, dur: 0.3 });
        sfx.boing();
      } else if (calmMode && want !== st.cur) {
        st.cur = want;
        const rt = target(want);
        pos.x = rt.cx;
        pos.y = rt.top;
      }
    } else if (st.mode === 'crouch') {
      const cc = clamp((now - st.t0) / 1000 / 0.2, 0, 1);
      sitK += (0 - sitK) * (1 - Math.exp(-dt * 11));
      P.sit = sitK;
      const sp2 = standPos(c);
      pos.x = sp2.x;
      pos.y = sp2.y;
      P.fold = 1.3 * smooth(cc);
      sqY = 1 - 0.05 * smooth(cc);
      if (cc >= 1) {
        st.pend = want;
        const tw = target(want);
        const up = tw.top < pos.y - 30;
        const pm = pinned >= 0;
        startJump(now, pos, { x: pm ? pinX : tw.cx, y: tw.top }, false, { web: up, manual: pm, dur: up ? 0.7 : 0.55 });
        if (up) {
          pop(pos.x, pos.y - sy, 'Thwip!');
          sfx.thwip();
        } else {
          sfx.boing();
        }
      }
    } else if (st.mode === 'jump') {
      st.pend = want;
      const u = clamp((now - st.t0) / 1000 / st.dur, 0, 1);
      const tg4 = target(want);
      let Ex = st.hop || st.toHang || st.toSeat || st.manual ? st.toX : tg4.cx;
      let Ey = st.hop || st.toHang || st.toSeat ? st.toY : tg4.top;
      if (st.toHang) {
        const hpe = hangPos(st.hangA, 0);
        Ex = hpe.x;
        Ey = hpe.y;
      }
      if (st.toSeat && !laneCardEl) {
        Ex = target(st.cur).sitX;
        Ey = target(st.cur).top + (RIG_H - SEAT) * k;
      }
      planted = false;
      sitK = st.toSeat || st.toHang ? sitK * (1 - u) : 0;
      if (st.web) {
        const C = {
          x: (st.from.x + Ex) / 2 + (Ex >= st.from.x ? -1 : 1) * 0.9 * cwp,
          y: Math.min(st.from.y, Ey) - 0.7 * ch,
        };
        const bp = bez(st.from, C, { x: Ex, y: Ey }, smooth(u));
        pos.x = bp.x;
        pos.y = bp.y;
        rotNow = (Ex >= st.from.x ? 1 : -1) * 16 * Math.sin(Math.PI * u);
        P.oR = { w: 1, s: 176, e: -4, r: 0 };
        P.tuck = 0.5 * Math.sin(Math.PI * u);
        P.up = 0;
        webHand = true;
      } else {
        const isShortWalk = st.hop && !st.fall && !st.toHang && !st.toSeat && Math.abs(Ex - st.from.x) < ch * 1.4;
        if (isShortWalk) {
          planted = true;
          pos.x = lerp(st.from.x, Ex, smooth(u));
          pos.y = lerp(st.from.y, Ey, u);
          const dir = Ex >= st.from.x ? 1 : -1;
          P.walk = { phase: u * Math.PI * 3, amp: Math.sin(Math.PI * u), dir };
          P.lean += dir * 4 * Math.sin(Math.PI * u);
          P.yaw = dir * 0.35 * Math.sin(Math.PI * u);
        } else {
          pos.x = lerp(st.from.x, Ex, u);
          let arc = st.fall ? 0 : st.hop ? ch * 0.35 : Math.max(ch * 0.55, Math.abs(Ey - st.from.y) * 0.12);
          if (st.toHang) arc = ch * 0.15;
          pos.y = lerp(st.from.y, Ey, st.fall ? u * u : u) - arc * 4 * u * (1 - u);
          // 3-phase jump: takeoff extension -> apex tuck -> landing prep
          if (st.fall) {
            P.tuck = 0.45 * (1 - u);
            P.up = 0.85;
            P.fold = 0.3 * u;
          } else if (u < 0.24) {
            const kTake = u / 0.24;
            P.tuck = 0.2 + 0.5 * kTake;
            P.up = 0.85 - 0.25 * kTake;
          } else if (u < 0.72) {
            const kApex = (u - 0.24) / 0.48;
            P.tuck = 0.7 + 0.6 * Math.sin(Math.PI * kApex);
            P.up = 0.6 - 0.2 * Math.sin(Math.PI * kApex);
          } else {
            const kLand = (u - 0.72) / 0.28;
            P.tuck = 0.7 * (1 - kLand * 0.75);
            P.fold = 0.38 * kLand;
            P.up = 0.4 - 0.22 * kLand;
          }
          P.lean += clamp((Ex - st.from.x) / 140, -1, 1) * 6 * Math.sin(Math.PI * u);
          if (st.toHang) {
            const gl = st.hangA.gripL;
            const go = { w: smooth((u - 0.4) * 2), s: 176, e: -4, r: 0 };
            if (gl) P.oL = go;
            else P.oR = go;
          }
        }
      }
      stretch = 1 + (u < 0.25 ? 0.06 * (1 - u / 0.25) : 0.02);
      P.yaw = st.web ? 0 : clamp((Ex - st.from.x) / 300, -1, 1) * (1 - u);
      S.eyeY += (0.9 - S.eyeY) * 0.3;
      if (u >= 1) {
        if (st.toHang) {
          st.mode = 'hang';
          hangT0 = now;
          sitting = false;
          sitK = 0;
        } else if (st.toSeat) {
          st.mode = 'stand';
          sitting = true;
          sitK = 1;
        } else {
          st.mode = 'land';
          st.t0 = now;
          landT = t;
          if (st.hop) {
            offX = Ex - c.cx;
          } else {
            st.cur = want;
            offX = st.manual ? Ex - pads[want].cx : 0;
          }
          sitting = false;
          G.pointed = false;
          G.tgt = [0, 0, 0, 0];
          G.next = t + 0.9;
          const pe = pads[st.cur] && pads[st.cur].el;
          if (pe && pe.animate && !calmMode) {
            pe.animate(
              [{ translate: '0 0' }, { translate: '0 7px', offset: 0.3 }, { translate: '0 0' }],
              { duration: 300, easing: 'ease-out' }
            );
          }
          pop(pos.x, pos.y - sy);
          const fallScale = clamp(Math.abs(st.toY - st.from.y) / (ch * 1.5), 0.3, 1.5);
          sfx.thud(fallScale);
        }
      }
    } else if (st.mode === 'land') {
      const tl = (now - st.t0) / 1000;
      pos.x = c.cx + offX;
      pos.y = c.top;
      sitK = 0;
      const d = Math.exp(-tl * 7);
      P.fold = Math.max(0, 1.5 * d * (0.55 + 0.45 * Math.cos(tl * 16)));
      P.up = 0.55 * Math.exp(-tl * 5);
      sqY = 1 - 0.1 * d * Math.cos(tl * 13);
      squashX = 1 + 0.08 * d * Math.cos(tl * 13);
      if (tl > 0.65) st.mode = 'stand';
    } else if (st.mode === 'react') {
      const ur = clamp((now - st.t0) / 1000 / st.dur, 0, 1);
      const sp3 = standPos(c);
      pos.x = sp3.x;
      pos.y = sp3.y;
      P.sit = sitK;
      if (st.rk === 'flip') {
        planted = false;
        const fa = ch * 0.5 * 4 * ur * (1 - ur);
        pos.y -= fa;
        rotNow = (c.free > 0 ? 1 : -1) * 360 * smooth(ur);
        P.tuck = 1.4 * Math.sin(Math.PI * ur);
        P.up = 0.4;
      } else if (st.rk === 'wave') {
        const wv = Math.sin(Math.PI * Math.min(1, ur * 1.1));
        const ph = t * 7.0;
        P.oL = { w: wv, s: 146 + Math.sin(ph) * 3, e: -4 + Math.sin(ph - 0.4) * 16, r: Math.sin(ph - 0.8) * 6 };
        P.oR = { w: wv * 0.35, s: 10, e: -10, r: 0 };
        P.lean += (-2 + Math.sin(ph) * 1.2) * wv;
        P.headX += -0.18 * wv;
        lookTX = 0;
        lookTY = 0;
      } else {
        const fx = Math.sin(Math.PI * ur);
        const pump = 1 + Math.sin(t * 12) * 0.08;
        P.oL = { w: fx, s: 88, e: 96 * pump, r: 0 };
        P.oR = { w: fx, s: 88, e: 96 * pump, r: 0 };
        P.fold = 0.35 * fx;
        lookTX = 0;
        lookTY = 0;
      }
      if (ur >= 1) {
        st.mode = 'stand';
        rotNow = 0;
      }
    } else if (st.mode === 'hang') {
      const th = (now - hangT0) / 1000;
      const hp = hangPos(st.hangA, th);
      const isWord = st.hangKind === 'word';
      pos.x = hp.x;
      pos.y = hp.y;
      planted = false;
      sitK = 0;
      rotNow = hp.rot;
      P.dangle = 1;
      stretch = 1.02;
      P.lean += (hp.gripL ? -1 : 1) * (4 + Math.sin(th * 1.7) * 2);
      const grip = { w: 1, s: 176, e: -4, r: 0 };
      const fa2 = Math.floor(th / 3.2) % 3;
      let free = { w: 1, s: 14 + Math.sin(th * 1.8) * 5, e: -14 + Math.sin(th * 2.2) * 5, r: 0 };
      if (fa2 === 0) free = { w: 1, s: 48 + Math.sin(th * 3.5) * 6, e: -16 + Math.sin(th * 2.5) * 5, r: 0 };
      else if (fa2 === 1) {
        const ph = th * 6.8;
        free = { w: 1, s: 146 + Math.sin(ph) * 3, e: -4 + Math.sin(ph - 0.4) * 16, r: Math.sin(ph - 0.8) * 6 };
      }
      if (hp.gripL) {
        P.oL = grip;
        P.oR = free;
      } else {
        P.oR = grip;
        P.oL = free;
      }
      if (fa2 === 0) {
        lookTX = hp.gripL ? 1 : -1;
        lookTY = 0.4;
      }
      const hy = st.hangA.y - sy;
      const letGo = st.release || (isWord ? th > 20 || hy < 24 || hy > vh - 40 : Math.abs(dy) > 0.4 || idle < 0.6);
      if (letGo) {
        releaseTo(now, want);
      } else if (!isWord && idle > TIMINGS.hangEnd) {
        const cs = target(st.cur);
        st.hangKind = '';
        startJump(now, pos, { x: cs.sitX, y: cs.top + (RIG_H - SEAT) * k }, false, { toSeat: true, dur: 0.45 });
      }
    }

    if (st.mode === 'stand') sqY += (1 - sqY) * 0.3;

    // Box acts
    const actTarget = actOn && st.mode === 'stand' && !calmMode && !cueMgr.getActive() ? 1 : 0;
    aw += (actTarget - aw) * (1 - Math.exp(-dt * 6));
    const nowAct = aw > 0.02 ? act : '';
    if (nowAct === 'wave') {
      const ph = t * 6.8;
      P.oL = { w: aw, s: 146 + Math.sin(ph) * 3, e: -4 + Math.sin(ph - 0.4) * 16, r: Math.sin(ph - 0.8) * 6 };
      P.oR = { w: aw * 0.35, s: 10, e: -10, r: 0 };
      P.lean += (-2 + Math.sin(ph) * 1.2) * aw;
      P.headX += -0.18 * aw;
      lookTX = 0;
      lookTY = 0;
    } else if (nowAct === 'phone') {
      P.oR = { w: aw, s: 15, e: -150, r: 0 };
      prop = 'phone';
      lookTX = 0.1;
      lookTY = 0.45;
    } else if (nowAct === 'draw') {
      P.oR = { w: aw, s: 40 + Math.sin(t * 7) * 4, e: -64 + Math.sin(t * 7) * 14, r: Math.sin(t * 7) * 6 };
      prop = 'pencil';
      lookTX = 0.7;
      lookTY = 0.5;
    } else if (nowAct === 'write') {
      P.oR = { w: aw, s: 20 + Math.sin(t * 10) * 3, e: -100 + Math.sin(t * 10) * 8, r: 0 };
      prop = 'pen';
      P.book = true;
      lookTX = 0;
      lookTY = 0.9;
    }
    const actBusy = aw > 0.3;

    // Ambient idle variety, impatient, morning yawn, quips, Spotify dance
    if (!calmMode && !dragging && st.mode === 'stand' && !actBusy) {
      if (FEATURES.timeOfDay && !morningYawnDone && currentDate().getHours() >= 5 && currentDate().getHours() < 12 && idle > 1.5 && !laneCardEl) {
        morningYawnDone = true;
        playCueAct('morning-yawn', { priority: CUE_PRIORITY.AMBIENT, act: 'yawnStretch', dur: 2200 });
      }
      if (FEATURES.impatient && !laneCardEl && idle > TIMINGS.impatientWatch && !impatientWatchDone) {
        impatientWatchDone = true;
        playCueAct('impatient-watch', { priority: CUE_PRIORITY.AMBIENT + 1, act: 'checkWatch', dur: 2000 });
      } else if (FEATURES.impatient && !laneCardEl && idle > TIMINGS.impatientTap && !impatientTapDone) {
        impatientTapDone = true;
        playCueAct('impatient-tap', { priority: CUE_PRIORITY.AMBIENT + 1, act: 'footTap', dur: 2400 });
      }

      if (FEATURES.idleVariety && idle > 2 && idle < sleepThreshold - 2 && t - lastIdleActAt > nextIdleActGap) {
        lastIdleActAt = t;
        nextIdleActGap = TIMINGS.actMinGap + Math.random() * (TIMINGS.actMaxGap - TIMINGS.actMinGap);
        const chosen = laneCardEl
          ? ['swingLegs', 'lookAround', 'thumbTwiddle'][Math.floor(Math.random() * 3)]
          : pickIdleVarietyAct(sitting);
        playCueAct(`idle-${chosen}`, { priority: CUE_PRIORITY.AMBIENT, act: chosen });
        if (FEATURES.quips && !laneCardEl && Math.random() < 0.25) {
          const avail = QUIPS.filter((q) => !usedQuips.has(q));
          const pool = avail.length ? avail : (usedQuips.clear(), QUIPS);
          const q = pool[Math.floor(Math.random() * pool.length)];
          usedQuips.add(q);
          bubble.say(q, { priority: 0 });
        }
      }

      // Spotify dance when track is playing & widget is near
      if (FEATURES.spotifyDance && spotifyTrack && spotifyTrack.isPlaying && !laneCardEl && idle < sleepThreshold) {
        const musicEl = document.querySelector('.comic-music-bar, .comic-footer-spotify');
        const nearMusic = musicEl
          ? (() => {
              const mr = musicEl.getBoundingClientRect();
              return mr.bottom > -vh && mr.top < vh * 2;
            })()
          : true;
        if (nearMusic && !cueMgr.getActive()) {
          const phase = (hashStr(spotifyTrack.trackId || spotifyTrack.trackName || '') % 628) / 100;
          playCueAct('spotify-dance', {
            priority: CUE_PRIORITY.AMBIENT + 2,
            act: 'dance',
            bpm: spotifyTrack.tempo || 100,
            phase,
            dur: 4000,
          });
        }
      }
    }

    // Tick cue manager
    const cueCtx = {
      posX: pos.x,
      posYScreen: pos.y - sy,
      ch,
      vh,
      vw,
      dragVx,
    };
    cueMgr.tick(now, dt, cueCtx);
    const activeCue = cueMgr.getActive();
    if (activeCue && sleepK > 0.4 && activeCue.priority > 0) {
      lastActive = t;
      sleepK = 0;
    }

    // Apply cuePose overrides
    if (cuePose) {
      if (cuePose.oL) P.oL = cuePose.oL;
      if (cuePose.oR) P.oR = cuePose.oR;
      if (cuePose.wL != null) P.wL = cuePose.wL;
      if (cuePose.wR != null) P.wR = cuePose.wR;
      if (cuePose.fold != null) P.fold = Math.max(P.fold, cuePose.fold);
      if (cuePose.tuck != null) P.tuck = Math.max(P.tuck, cuePose.tuck);
      if (cuePose.up != null) P.up = Math.max(P.up, cuePose.up);
      if (cuePose.yaw != null) P.yaw = cuePose.yaw;
      if (cuePose.lean != null) P.lean += cuePose.lean;
      if (cuePose.sit != null) P.sit = Math.max(P.sit, cuePose.sit);
      if (cuePose.dangle != null) P.dangle = Math.max(P.dangle, cuePose.dangle);
      if (cuePose.rot != null) rotNow += cuePose.rot;
      if (cuePose.jumpArc) {
        planted = false;
        pos.y -= ch * 0.45 * cuePose.jumpArc;
      }
      if (cuePose.headX != null) P.headX += cuePose.headX;
      if (cuePose.headY != null) P.headY += cuePose.headY;
      if (cuePose.lookTX != null) lookTX = cuePose.lookTX;
      if (cuePose.lookTY != null) lookTY = cuePose.lookTY;
      if (cuePose.prop) prop = cuePose.prop;
      if (cuePose.headProp) P.headProp = cuePose.headProp;
      if (cuePose.book) P.book = true;
      if (cuePose.balls) P.balls = true;
    }

    // Standing gestures (when no act & no cue)
    if (st.mode === 'stand' && t > G.next && sitK < 0.2 && !actBusy && !cuePose && !calmMode && !laneCardEl) pickGesture(t);
    const gk = 1 - Math.exp(-dt * 7);
    const gActive = !calmMode && !cuePose && (((st.mode === 'stand' && sitK < 0.3 && !actBusy) || st.mode === 'land'));
    const tgt = gActive ? G.tgt : [0, 0, 0, 0];
    G.wL += (tgt[0] - G.wL) * gk;
    G.wR += (tgt[1] - G.wR) * gk;
    G.pL += (tgt[2] - G.pL) * gk;
    G.pR += (tgt[3] - G.pR) * gk;
    G.yaw += ((gActive ? G.tYaw : 0) - G.yaw) * gk;
    if (!cuePose) {
      P.wL = G.wL;
      P.wR = G.wR;
      P.pL = G.pL;
      P.pR = G.pR;
      if (gActive) P.yaw = G.yaw;
    }

    // Slow scroll amble (walking gait)
    if (FEATURES.slowScrollAmble && Math.abs(dy) > 0.2 && Math.abs(vel) < 1.2) {
      if (!slowScrollStart) slowScrollStart = now;
      if (now - slowScrollStart > 1600 && st.mode === 'stand' && sitK < 0.2) {
        P.walk = { phase: t * 5.4, amp: 0.65, dir: dy > 0 ? 1 : -1 };
        P.lean += Math.sin(t * 2.2) * 1.4;
      }
    } else {
      slowScrollStart = 0;
    }

    // Fast scrolling dizziness
    const fast = !suppressed && !calmMode && Math.abs(vel) > 22 ? 1 : 0;
    dz += (fast - dz) * 0.08;
    if (dz > 0.5 && !dzPop && (st.mode === 'stand' || st.mode === 'land')) {
      dzPop = true;
      pop(pos.x, pos.y - sy, 'Whoa!');
      sfx.huh();
    }
    if (dz < 0.1) dzPop = false;
    if (dz > 0.05 && (st.mode === 'stand' || st.mode === 'land')) {
      P.dizzy = dz;
      P.fold += 0.45 * dz;
      const db = { w: dz, s: 78, e: -26, r: 0 };
      if (!P.oL) P.oL = db;
      if (!P.oR) P.oR = db;
    }

    // Sleep
    const sleepT = !calmMode && st.mode === 'stand' && (sitK > 0.95 || laneCardEl) && idle > sleepThreshold ? 1 : 0;
    const wasAsleep = sleepK > 0.6;
    sleepK += (sleepT - sleepK) * (1 - Math.exp(-dt * 2.5));
    if (wasAsleep && sleepK < 0.6 && idle < 1) {
      pop(pos.x, pos.y - sy, 'Huh?!');
      sfx.huh();
    }
    P.sleep = sleepK;
    if (zzzEl) {
      if (sleepK > 0.5) {
        zzzEl.classList.add('on');
        zzzEl.style.transform = `translate3d(${(pos.x + 100 * k).toFixed(1)}px,${(pos.y - sy - ch * 0.92).toFixed(1)}px,0)`;
        if (FEATURES.ambientSound && now - lastSnoreAt > 2600) {
          lastSnoreAt = now;
          sfx.snore();
        }
      } else {
        zzzEl.classList.remove('on');
      }
    }

    // Peek over box edge
    const overBox =
      !calmMode &&
      st.mode === 'stand' &&
      !actBusy &&
      !laneCardEl &&
      t - ptr.t < 2.5 &&
      ptr.x > c.left &&
      ptr.x < c.right &&
      ptr.y > c.top - sy &&
      ptr.y < c.bot - sy;
    peek += ((overBox ? 1 : 0) - peek) * 0.1;
    P.peek = peek;

    // Cursor stare & reading along
    const calmModeIdle = (st.mode === 'stand' || st.mode === 'hang') && !actBusy && !cuePose;
    if (laneCardEl && laneInputFocus && laneCaretPt) {
      const hxp = pos.x;
      const hyp = pos.y - sy - ch * 0.65;
      lookTX = clamp((laneCaretPt.x - hxp) / (vw * 0.3), -1, 1);
      lookTY = clamp((laneCaretPt.y - hyp) / (vh * 0.3), -1, 1);
    } else if (laneCardEl && lanePointTarget) {
      const r = lanePointTarget.getBoundingClientRect();
      const tx = r.left + r.width / 2;
      const ty = r.top + r.height / 2;
      const aim = evalAct('pointAt', t, 2, { posX: pos.x, posYScreen: pos.y - sy, ch, vh, vw, targetX: tx, targetY: ty });
      if (aim) Object.assign(P, aim);
    } else if (calmModeIdle && t - ptr.t < 2.5) {
      const hxp = pos.x;
      const hyp = pos.y - sy - ch * (st.mode === 'hang' ? 0.85 : 0.9 - sitK * 0.35);
      lookTX = clamp((ptr.x - hxp) / (vw * 0.3), -1, 1);
      lookTY = clamp((ptr.y - hyp) / (vh * 0.3), -1, 1);
      nextGlance = t + 0.6;

      // Cursor proximity curiosity & stare game (mouse/pen only)
      if (ptr.type !== 'touch' && !laneCardEl) {
        const dist = Math.hypot(ptr.x - pos.x, ptr.y - (pos.y - sy - ch * 0.6));
        if (dist < 200) {
          const prox = 1 - dist / 200;
          P.headX += lookTX * 0.25 * prox;
          P.lean += lookTX * 1.4 * prox;
        }
        if (FEATURES.cursorStare && dist < 250 && now - ptr.restAt > TIMINGS.starePokeMs && ptr.restAt > 0) {
          ptr.restAt = now + 999999;
          playCueAct('cursor-stare-poke', {
            priority: CUE_PRIORITY.GAZE,
            act: 'pointAt',
            targetX: ptr.x,
            targetY: ptr.y,
            dur: 1200,
            cooldown: TIMINGS.stareCooldownMs,
            onEnd: () => playCueAct('cursor-stare-shrug', { priority: CUE_PRIORITY.GAZE, act: 'shrug', dur: 1100 }),
          });
        }
      }
    } else if (FEATURES.readAlong && calmModeIdle && idle > 2 && !laneCardEl) {
      // Read-along scan across centered text block
      const readEl = findCenteredReadBlock(now);
      if (readEl) {
        const rr = readEl.getBoundingClientRect();
        const scan = (Math.sin(t * 1.8) + 1) * 0.5;
        const rx = rr.left + rr.width * scan;
        const ry = rr.top + rr.height * 0.5;
        lookTX = clamp((rx - pos.x) / (vw * 0.35), -1, 1);
        lookTY = clamp((ry - (pos.y - sy - ch * 0.85)) / (vh * 0.35), -1, 1);
        P.headY += Math.sin(t * 2.5) * 0.15;
      } else if (t > nextGlance) {
        if (Math.random() < 0.3) {
          lookTX = 0;
          lookTY = 0;
        } else {
          lookTX = (Math.random() * 2 - 1) * 0.95;
          lookTY = (Math.random() * 2 - 1) * 0.6;
        }
        nextGlance = t + 0.9 + Math.random() * 2;
      }
    } else if (t > nextGlance && calmModeIdle) {
      if (Math.random() < 0.3) {
        lookTX = 0;
        lookTY = 0;
      } else {
        lookTX = (Math.random() * 2 - 1) * 0.95;
        lookTY = (Math.random() * 2 - 1) * 0.6;
      }
      nextGlance = t + 0.9 + Math.random() * 2;
    }

    if (dz > 0.3) {
      lookTX = Math.sin(t * 13);
      lookTY = Math.cos(t * 11) * 0.6;
    }
    S.eyeX += (lookTX - S.eyeX) * 0.36;
    if (st.mode !== 'jump') S.eyeY += (lookTY - S.eyeY) * 0.36;
    S.headX += (S.eyeX - S.headX) * 0.11;
    S.headY += (S.eyeY - S.headY) * 0.11;

    if (t > nextBlink) {
      blinkStart = t;
      nextBlink = t + 1.8 + Math.random() * 3.4;
      if (Math.random() < 0.2) nextBlink = t + 0.28;
    }
    const bt = (t - blinkStart) / 0.22;
    const blinkCurve = bt >= 0 && bt <= 1 ? Math.pow(Math.sin(bt * Math.PI), 0.72) : 0;
    const relaxedLid = 0.1 + (sleepK > 0 ? sleepK * 0.9 : 0);
    S.blink = Math.max(relaxedLid, blinkCurve, sleepK > 0.4 ? sleepK : 0);

    P.prop = prop;
    const rise = pose(P);

    const vyFeet = pos.y - sy + (planted && sitK < 0.01 ? rise * kEff : 0);
    const yawS = 1 - 0.09 * Math.abs(P.yaw);
    rot = rotNow;
    stage.style.transform = `translate3d(${pos.x.toFixed(1)}px,${vyFeet.toFixed(1)}px,0) rotate(${(lean * 0.3 + rot).toFixed(2)}deg) scale(${(kEff * yawS * squashX).toFixed(4)},${(kEff * sqY * stretch).toFixed(4)}) translate(-${ANCHOR_X}px,-${RIG_H}px)`;
    stage.style.visibility = laneCardEl && coverFallback ? 'hidden' : '';
    if (laneCardEl && chosenPerch && chosenPerch.clipAtY != null) {
      const clipBottom = Math.max(0, (vyFeet - chosenPerch.clipAtY) / kEff);
      stage.style.clipPath = `inset(0px 0px ${clipBottom.toFixed(1)}px 0px)`;
    } else if (stage.style.clipPath) {
      stage.style.clipPath = '';
    }

    if (webHand) {
      const hv = rotv(HAND.x * k, -HAND.y * k, rot + lean * 0.3);
      const wu = clamp((now - st.t0) / 1000 / st.dur, 0, 1);
      const tw3 = target(want);
      const A = st.toHang && st.hangA ? { x: st.hangA.x, y: st.hangA.y } : { x: tw3.free > 0 ? tw3.right : tw3.left, y: tw3.top };
      drawThread(A.x, A.y - sy, pos.x + hv.x, vyFeet + hv.y, (1 - smooth((wu - 0.7) * 3.3)).toFixed(2));
      thr = 1;
    }
    if (!thr) thread.style.opacity = 0;

    const gy = laneCardEl ? pos.y - sy : ground.top - sy;
    const alt = Math.max(0, gy - (pos.y - sy));
    const sc = 1 / (1 + alt / (ch * 0.9));
    shadow.style.transform = `translate3d(${pos.x.toFixed(1)}px,${(gy + 2).toFixed(1)}px,0) scale(${(kEff * 1.9 * sc).toFixed(3)},${(kEff * 1.9 * sc).toFixed(3)})`;
    shadow.style.opacity =
      (laneCardEl && (coverFallback || chosenPerch?.clipAtY != null)) ||
      dragging ||
      st.mode === 'hang' ||
      (st.mode === 'jump' && st.web)
        ? 0
        : ((0.35 + 0.65 * sc) * (1 - sitK)).toFixed(2);

    // Update speech bubble position (headTopY is always vyFeet - RIG_H * kEff)
    const headTopY = vyFeet - ch;
    bubble.update(now, pos.x, headTopY, vyFeet, vw, vh, chosenPerch?.bubbleSide || 'top');
  }

  let cachedReadBlock = null;
  let lastReadCheckAt = 0;

  function findCenteredReadBlock(nowMs = performance.now()) {
    if (nowMs - lastReadCheckAt < 400) return cachedReadBlock;
    lastReadCheckAt = nowMs;
    const blocks = document.querySelectorAll('[data-andy-read], main p, main li');
    const mid = vh * 0.5;
    let best = null;
    let bestDist = 180;
    for (const el of blocks) {
      const r = el.getBoundingClientRect();
      if (r.height < 14 || r.width < 40 || r.bottom < 80 || r.top > vh - 80) continue;
      const d = Math.abs((r.top + r.bottom) / 2 - mid);
      if (d < bestDist) {
        bestDist = d;
        best = el;
      }
    }
    cachedReadBlock = best;
    return best;
  }

  // ---- Tapping, dragging, cursor dodge, mobile long press ----
  const INTERACTIVE = 'a, button, input, textarea, select, label, summary, header, nav, [role="button"], [data-andy-ignore], .andy-controls';

  function nearestPad(x, y, sy, ch) {
    let best = -1;
    let bd = 1e9;
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      const vt = p.top - sy;
      const vb = p.bot - sy;
      if (vt < ch * 0.7 || vt > vh - 10) continue;
      const dx = Math.max(p.left - x, 0, x - p.right);
      const dy = Math.max(vt - y, 0, y - vb);
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    cachedReadBlock = best;
    return best;
  }

  function wordAt(x, y) {
    let node = null;
    let off = 0;
    if (document.caretPositionFromPoint) {
      const cp = document.caretPositionFromPoint(x, y);
      if (cp) {
        node = cp.offsetNode;
        off = cp.offset;
      }
    } else if (document.caretRangeFromPoint) {
      const cr = document.caretRangeFromPoint(x, y);
      if (cr) {
        node = cr.startContainer;
        off = cr.startOffset;
      }
    }
    if (!node || node.nodeType !== 3) return null;
    const el = node.parentElement;
    if (!el || (el.closest && el.closest(INTERACTIVE))) return null;
    const cs = getComputedStyle(el);
    if (parseFloat(cs.opacity) < 0.3 || cs.visibility === 'hidden') return null;

    const text = node.data;
    const isW = (ch) => /[\p{L}\p{N}'\u2019-]/u.test(ch);
    let a = Math.min(off, text.length);
    let b = a;
    while (a > 0 && isW(text[a - 1])) a--;
    while (b < text.length && isW(text[b])) b++;
    if (b - a < 1) return null;

    const r = document.createRange();
    r.setStart(node, a);
    r.setEnd(node, b);
    const rects = r.getClientRects();
    let hit = null;
    for (let i = 0; i < rects.length; i++) {
      const q = rects[i];
      if (x >= q.left - 6 && x <= q.right + 6 && y >= q.top - 6 && y <= q.bottom + 6) {
        hit = q;
        break;
      }
    }
    return hit ? { range: r, rect: hit } : null;
  }

  function hangOnWord(now, w, x) {
    const sy = getScroll() || 0;
    const rr = w.rect;
    const cw = RIG_W * k;
    const reach = HAND.x * k;
    const fx = clamp((x - rr.left) / Math.max(1, rr.width), 0.12, 0.88);
    const gx = rr.left + fx * rr.width;
    const gy = rr.top + sy + rr.height * 0.18;
    const vy = gy - sy;
    if (vy < 40 || vy > vh - 110) return false;
    let gripL = gx + reach <= vw - cw * 0.5 - 4;
    if (!gripL && gx - reach < cw * 0.5 + 4) gripL = gx < vw / 2;

    st.hangA = { x: gx, y: gy, gripL };
    st.hangKind = 'word';
    st.hangRange = w.range;
    st.hangFx = fx;
    st.release = false;
    pinned = -1;
    hangDone = true;
    sitting = false;

    const hp0 = hangPos(st.hangA, 0);
    const up = hp0.y < pos.y - 30;
    startJump(now, pos, { x: hp0.x, y: hp0.y }, false, { toHang: true, web: up, dur: up ? 0.7 : 0.45 });
    if (up) {
      pop(pos.x, pos.y - sy, 'Thwip!');
      sfx.thwip();
    } else {
      sfx.boing();
    }
    return true;
  }

  function onTap(e, now) {
    const tNow = (now - t0) / 1000;
    if (calmMode || !pads.length || paused || laneCardEl) return;
    if (st.mode !== 'stand' && st.mode !== 'land' && st.mode !== 'hang' && st.mode !== 'react') return;
    if (e.target && e.target.closest && e.target.closest(INTERACTIVE)) return;

    const sy = getScroll() || 0;
    const ch = RIG_H * k;
    const cw = RIG_W * k;
    const x = e.clientX;
    const y = e.clientY;
    const inChar = Math.abs(x - pos.x) < cw * 0.55 && y > pos.y - sy - ch && y < pos.y - sy + 8;

    if (inChar) {
      if (st.mode === 'stand' || st.mode === 'react' || st.mode === 'land') {
        lastActive = tNow;
        if (FEATURES.fiveClickGrump) {
          clickTimes.push(now);
          while (clickTimes.length && now - clickTimes[0] > TIMINGS.fiveClickWindowMs) clickTimes.shift();
          if (clickTimes.length >= 5) {
            clickTimes.length = 0;
            st.mode = 'stand';
            rot = 0;
            bubble.say('Okay, okay…', { priority: CUE_PRIORITY.TAP, bypassBudget: true, replace: true });
            playCueAct('five-click-grump', {
              priority: CUE_PRIORITY.TAP + 5,
              act: 'armsCrossedGrumpy',
              dur: 1500,
              replaceSame: true,
              onEnd: () => playCueAct('five-click-laugh', { priority: CUE_PRIORITY.TAP + 5, act: 'laugh', dur: 1600 }),
            });
            return;
          }
        }
        if (st.mode === 'stand') {
          if (Math.random() < 0.45) {
            reactStart(now, ['wave', 'flex', 'flip'][Math.floor(Math.random() * 3)]);
          } else {
            const tapActs = [
              { act: 'waveHello', label: 'Hey!' },
              { act: 'thumbsUp', label: 'Nice!' },
              { act: 'powerPose', label: 'Bam!' },
              { act: 'laugh', label: 'Haha!' },
              { act: 'fistBump', label: 'Yo!' },
              { act: 'bow', label: 'Ta-da!' },
              { act: 'backflip', label: 'Hya!' },
            ];
            const pick = tapActs[Math.floor(Math.random() * tapActs.length)];
            sfx.pop();
            pop(pos.x, pos.y - sy, pick.label);
            playCueAct(`tap-${pick.act}`, {
              priority: CUE_PRIORITY.TAP,
              act: pick.act,
              replaceSame: true,
            });
          }
        }
      }
      return;
    }

    lastActive = tNow;

    const w = wordAt(x, y);
    if (w && hangOnWord(now, w, x)) return;

    const j = nearestPad(x, y, sy, ch);
    if (j < 0) return;

    const curPad = pads[j];
    const tx = clamp(x, curPad.left + cw * 0.5, curPad.right - cw * 0.5);
    if (j === st.cur && st.mode === 'hang') {
      st.release = true;
      pinned = -1;
      return;
    }
    if (j === st.cur) {
      if (st.mode === 'stand' && sitK < 0.3 && Math.abs(tx - pos.x) > cw * 0.4) {
        startJump(now, pos, { x: tx, y: curPad.top }, false, { hop: true, dur: 0.35 });
        sfx.boing();
      }
      return;
    }

    pinned = j;
    pinX = tx;
    if (st.mode === 'hang') st.release = true;
  }

  function endDrag(drop) {
    if (!dragging) return;
    dragging = false;
    document.body.style.userSelect = '';
    if (!drop || !pads.length) return;
    const now = performance.now();
    const sy = getScroll() || 0;
    const ch = RIG_H * k;
    const cw = RIG_W * k;
    let best = -1;
    let bestDist = 1e9;
    // Nearest pad below pointer, else nearest overall
    for (let i = 0; i < pads.length; i++) {
      const p = pads[i];
      if (p.top - sy >= pos.y - sy - 10 && p.top - sy < vh) {
        const d = Math.abs(p.top - pos.y);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      }
    }
    if (best < 0) best = nearestPad(pos.x, pos.y - sy, sy, ch);
    if (best < 0) best = clamp(st.cur, 0, pads.length - 1);
    const pad = pads[best];
    const tx = clamp(pos.x, pad.left + cw * 0.5, pad.right - cw * 0.5);
    pinned = best;
    pinX = tx;
    st.pend = best;
    startJump(now, pos, { x: tx, y: pad.top }, true, { manual: true });
    playCueAct('drop-react', { priority: CUE_PRIORITY.TAP, act: Math.random() < 0.5 ? 'shrug' : 'laugh', dur: 1300 });
  }

  let down = null;
  let lastDodgeAt = 0;

  const onPointerMove = (e) => {
    const now = performance.now();
    const prevT = ptr.t;
    const dtMs = Math.max(1, (now - t0) - prevT * 1000);
    const distMoved = Math.hypot(e.clientX - ptr.lastX, e.clientY - ptr.lastY);
    ptr.speed = distMoved / dtMs;
    ptr.type = e.pointerType || 'mouse';
    if (distMoved > 3) ptr.restAt = now;
    ptr.lastX = e.clientX;
    ptr.lastY = e.clientY;
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    ptr.t = (now - t0) / 1000;

    if (dragging) {
      const sy = getScroll() || 0;
      const nx = clamp(e.clientX + dragOffset.x, 30, vw - 30);
      const ny = clamp(e.clientY + dragOffset.y, RIG_H * k * 0.8, vh - 12);
      dragVx = nx - dragLastX;
      dragLastX = nx;
      pos.x = nx;
      pos.y = ny + sy;
      return;
    }

    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) {
      clearTimeout(dragHoldTimer);
      clearTimeout(longPressTimer);
    }

    // Dodge game (mouse/pen only)
    if (
      FEATURES.cursorDodge &&
      !calmMode &&
      !laneCardEl &&
      ptr.type !== 'touch' &&
      st.mode === 'stand' &&
      sleepK < 0.3 &&
      now - lastDodgeAt > TIMINGS.dodgeCooldownMs &&
      ptr.speed > TIMINGS.dodgeSpeedThreshold
    ) {
      const sy = getScroll() || 0;
      const d = Math.hypot(e.clientX - pos.x, e.clientY - (pos.y - sy - RIG_H * k * 0.5));
      if (d < TIMINGS.dodgeRadius) {
        lastDodgeAt = now;
        const curPad = target(st.cur);
        const cw = RIG_W * k;
        const dir = e.clientX > pos.x ? -1 : 1;
        const tx = clamp(pos.x + dir * cw * 1.1, curPad.left + cw * 0.5, curPad.right - cw * 0.5);
        if (Math.abs(tx - pos.x) > cw * 0.3) {
          startJump(now, pos, { x: tx, y: curPad.top }, false, { hop: true, dur: 0.28 });
          sfx.boing();
        }
      }
    }
  };

  const onPointerDown = (e) => {
    const now = performance.now();
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    ptr.t = (now - t0) / 1000;
    ptr.type = e.pointerType || 'mouse';
    down = { x: e.clientX, y: e.clientY, t: now, sy: getScroll() || 0, target: e.target };

    if (calmMode || paused || laneCardEl) return;
    const sy = getScroll() || 0;
    const ch = RIG_H * k;
    const cw = RIG_W * k;
    const inChar = Math.abs(e.clientX - pos.x) < cw * 0.55 && e.clientY > pos.y - sy - ch && e.clientY < pos.y - sy + 8;

    if (inChar && e.pointerType !== 'touch' && FEATURES.cursorDrag) {
      clearTimeout(dragHoldTimer);
      dragHoldTimer = window.setTimeout(() => {
        if (!down) return;
        dragging = true;
        down = null;
        const curSy = getScroll() || 0;
        dragOffset = { x: pos.x - e.clientX, y: pos.y - curSy - e.clientY };
        dragLastX = pos.x;
        document.body.style.userSelect = 'none';
        bubble.say('Whoa!', { priority: CUE_PRIORITY.FORCED, bypassBudget: true });
      }, TIMINGS.dragHoldMs);
    } else if (inChar && e.pointerType === 'touch' && FEATURES.mobileLongPress) {
      clearTimeout(longPressTimer);
      longPressTimer = window.setTimeout(() => {
        if (!down) return;
        down = null;
        bubble.say('Hero mode!', { priority: CUE_PRIORITY.TAP, bypassBudget: true });
        playCueAct('hero-mode', { priority: CUE_PRIORITY.TAP + 5, act: 'superheroPose', dur: 2200 });
      }, TIMINGS.longPressMs);
    }
  };

  const onPointerCancel = () => {
    down = null;
    clearTimeout(dragHoldTimer);
    clearTimeout(longPressTimer);
    if (dragging) endDrag(true);
  };

  const onPointerUp = (e) => {
    clearTimeout(dragHoldTimer);
    clearTimeout(longPressTimer);
    if (dragging) {
      down = null;
      endDrag(true);
      return;
    }
    const d = down;
    down = null;
    if (!d) return;
    if (d.target && d.target.closest && d.target.closest('.andy-controls')) return;
    const now = performance.now();
    if (
      now - d.t > 500 ||
      Math.abs(e.clientX - d.x) > 10 ||
      Math.abs(e.clientY - d.y) > 10 ||
      Math.abs((getScroll() || 0) - d.sy) > 4
    ) {
      return;
    }
    onTap({ clientX: d.x, clientY: d.y, target: d.target }, now);
  };

  // Delegated hover & focus cues (desktop pointer: fine only)
  const canHover = typeof window !== 'undefined' && window.matchMedia && Boolean(window.matchMedia('(hover: hover) and (pointer: fine)')?.matches);
  let hoverIntentTimer = 0;

  const handleElementCue = (el) => {
    if (calmMode || paused || laneCardEl || dragging || !el || !el.getBoundingClientRect) return;
    const now = performance.now();
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.bottom < 0 || r.top > vh) return;

    const proj = el.closest && el.closest('[data-andy="project"]');
    if (proj && FEATURES.projectCues) {
      const isFav = proj.hasAttribute('data-andy-fav');
      const sy = getScroll() || 0;
      const j = nearestPad(r.left + r.width / 2, r.top + r.height / 2, sy, RIG_H * k);
      if (j >= 0 && j !== st.cur && st.mode === 'stand') {
        pinned = j;
        pinX = pads[j].cx;
      }
      playCueAct(isFav ? 'project-fav' : 'project-point', {
        priority: CUE_PRIORITY.HOVER,
        act: isFav ? 'thumbsUp' : 'pointAt',
        targetX: r.left + r.width / 2,
        targetY: r.top + r.height / 2,
        dur: 1800,
        cooldown: 2500,
      });
      return;
    }

    if (!FEATURES.linkCues) return;
    const link = el.closest && el.closest('a, button');
    if (!link || link.closest('.andy-controls, [data-andy-ignore], [data-andy-lane-card]')) return;
    if (now - lastHoverGlobalAt < TIMINGS.linkGlobalCooldownMs) return;
    const prevElAt = hoverElementCooldowns.get(link) || 0;
    if (now - prevElAt < TIMINGS.linkCooldownMs) return;
    lastHoverGlobalAt = now;
    hoverElementCooldowns.set(link, now);

    const href = link.getAttribute('href') || '';
    if ((href.startsWith('mailto:') || href.startsWith('tel:')) && !mailtoShown) {
      mailtoShown = true;
      bubble.say('Call me maybe?', { priority: CUE_PRIORITY.HOVER });
      playCueAct('mimic-call', { priority: CUE_PRIORITY.HOVER, act: 'mimicCall', dur: 2200 });
      return;
    }

    let social = null;
    if (FEATURES.socialProps && href.startsWith('http')) {
      try {
        const host = new URL(href).hostname.replace(/^www\./, '');
        social = SOCIAL_HOST_MAP.find((s) => s.hosts.includes(host)) || null;
      } catch (e) {}
    }

    if (social && social.act !== 'point') {
      playCueAct(`social-${social.act}`, {
        priority: CUE_PRIORITY.HOVER,
        act: social.act,
        prop: social.prop,
        dur: 2000,
      });
      return;
    }

    const isCta = link.hasAttribute('data-andy-cta');
    playCueAct(isCta ? 'cta-point' : 'link-point', {
      priority: CUE_PRIORITY.HOVER,
      act: 'pointAt',
      targetX: r.left + r.width / 2,
      targetY: r.top + r.height / 2,
      prop: social ? social.prop : '',
      dur: isCta ? 1800 : 1400,
    });
  };

  const onDocMouseOver = (e) => {
    if (!canHover) return;
    const targetEl = e.target;
    clearTimeout(hoverIntentTimer);
    hoverIntentTimer = window.setTimeout(() => handleElementCue(targetEl), TIMINGS.projectHoverIntentMs);
  };

  const onDocFocusIn = (e) => {
    handleElementCue(e.target);
  };

  // Konami code
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let konamiIdx = 0;
  let lastKonamiAt = 0;

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && dragging) {
      endDrag(true);
      return;
    }
    if (!FEATURES.konami || calmMode) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
    const kKey = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (kKey === KONAMI[konamiIdx]) {
      konamiIdx++;
      if (konamiIdx === KONAMI.length) {
        konamiIdx = 0;
        const now = performance.now();
        if (!lastKonamiAt || now - lastKonamiAt > TIMINGS.konamiCooldownMs) {
          lastKonamiAt = now;
          bubble.say('+30 lives', { priority: CUE_PRIORITY.SCENE, bypassBudget: true, replace: true });
          spawnConfetti();
          playCueAct('konami-flip', { priority: CUE_PRIORITY.SCENE, act: 'backflip', dur: 850, replaceSame: true });
        }
      }
    } else {
      konamiIdx = kKey === KONAMI[0] ? 1 : 0;
    }
  };

  const onVisibility = () => {
    const now = performance.now();
    if (document.hidden) {
      hiddenAt = now;
      return;
    }
    last = now;
    if (!FEATURES.tabReturn || !hiddenAt || calmMode || laneCardEl) return;
    const awayMs = now - hiddenAt;
    hiddenAt = 0;
    if (awayMs >= TIMINGS.tabSleepMinMs) {
      lastActive = (now - t0) / 1000;
      sleepK = 0;
      bubble.say("Oh, you're back!", { priority: CUE_PRIORITY.SCENE, bypassBudget: true });
      playCueAct('tab-startle', {
        priority: CUE_PRIORITY.SCENE,
        act: 'startle',
        dur: 900,
        cooldown: TIMINGS.tabReturnCooldownMs,
      });
    } else if (awayMs >= TIMINGS.tabLookUpMinMs) {
      playCueAct('tab-lookup', {
        priority: CUE_PRIORITY.AMBIENT + 5,
        act: 'lookAround',
        dur: 1400,
        cooldown: TIMINGS.tabReturnCooldownMs,
      });
    }
  };

  const onImgLoad = (e) => {
    if (e.target && (e.target.tagName === 'IMG' || e.target.tagName === 'VIDEO')) {
      scheduleMeasure();
    }
  };

  const onBlur = () => {
    if (dragging) endDrag(true);
  };

  let padResizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    padResizeObserver = new ResizeObserver(scheduleMeasure);
  }

  let footerObserver = null;
  function setupFooterObserver() {
    if (!FEATURES.footerWave || typeof IntersectionObserver === 'undefined') return;
    const footerEl = document.querySelector('footer');
    if (!footerEl) return;
    footerObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !footerWaved && !calmMode && !laneCardEl) {
            footerWaved = true;
            playCueAct('footer-wave', { priority: CUE_PRIORITY.SCENE, act: 'waveHello', dur: 2200 });
          }
        }
      },
      { threshold: 0.15 }
    );
    footerObserver.observe(footerEl);
  }

  let fontDisposed = false;

  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    measureNow();
    setupFooterObserver();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', scheduleMeasure);
    window.addEventListener('orientationchange', scheduleMeasure);
    window.addEventListener('load', scheduleMeasure);
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('load', onImgLoad, true);
    document.addEventListener('mouseover', onDocMouseOver, { passive: true });
    document.addEventListener('focusin', onDocFocusIn, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', scheduleMeasure);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!fontDisposed) scheduleMeasure();
      });
    }
    if (debug && typeof window !== 'undefined') {
      window.__andy = debugState;
    }
    rafId = requestAnimationFrame(frame);
  }

  function stop() {
    if (!running) return;
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (measureRaf) cancelAnimationFrame(measureRaf);
    measureRaf = 0;
    clearTimeout(dragHoldTimer);
    clearTimeout(longPressTimer);
    clearTimeout(hoverIntentTimer);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointercancel', onPointerCancel);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('resize', scheduleMeasure);
    window.removeEventListener('orientationchange', scheduleMeasure);
    window.removeEventListener('load', scheduleMeasure);
    document.removeEventListener('visibilitychange', onVisibility);
    document.removeEventListener('load', onImgLoad, true);
    document.removeEventListener('mouseover', onDocMouseOver);
    document.removeEventListener('focusin', onDocFocusIn);
    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', scheduleMeasure);
    }
    if (padResizeObserver) padResizeObserver.disconnect();
    if (footerObserver) footerObserver.disconnect();
  }

  function destroy() {
    fontDisposed = true;
    stop();
    cueMgr.clearAll();
    bubble.clear();
    if (ac && typeof ac.close === 'function') {
      ac.close().catch(() => {});
    }
    ac = null;
    stage.innerHTML = '';
    if (debug && typeof window !== 'undefined' && window.__andy === debugState) {
      delete window.__andy;
    }
  }

  return {
    start,
    stop,
    remeasure: scheduleMeasure,
    destroy,
    say: (text, opts) => bubble.say(text, opts),
    cue: (id, opts) => playCueAct(id, opts),
    busy: setBusy,
    lookAt: (x, y) => {
      ptr.x = x;
      ptr.y = y;
      ptr.t = (performance.now() - t0) / 1000;
    },
    setCalmMode(val) {
      calmMode = !!val;
    },
    setLabOverrides({ headProp, dateOverride }) {
      labHeadProp = headProp || '';
      labDateOverride = dateOverride || null;
    },
    setSpotifyTrack(track) {
      if (spotifyTrack && track && spotifyTrack.trackId !== track.trackId) {
        playCueAct('track-change', { priority: CUE_PRIORITY.AMBIENT + 3, act: 'lookAround', dur: 1100 });
      }
      spotifyTrack = track;
    },
    setLaneCardEl(el, opt = {}) {
      const wasOpen = Boolean(laneCardEl);
      laneCardEl = el || null;
      if (laneCardEl) {
        lastActive = (performance.now() - t0) / 1000;
        const lp = chooseCoverPerch(getScroll() || 0);
        if (lp) {
          if (opt.dropIn && !calmMode && !wasOpen) {
            pos.x = lp.x;
            pos.y = lp.y - RIG_H * k * (TIMINGS.coverScale || 0.72) * 0.9;
            st.mode = 'jump';
            st.t0 = performance.now();
            st.from = { x: pos.x, y: pos.y };
            st.toX = lp.x;
            st.toY = lp.y;
            st.fall = true;
            st.web = false;
            st.hop = false;
            st.toSeat = lp.sitting;
            st.toHang = false;
            st.manual = true;
            st.dur = 0.45;
          } else {
            pos.x = lp.x;
            pos.y = lp.y;
            st.mode = 'stand';
            sitting = lp.sitting;
            sitK = lp.sitting ? 1 : 0;
          }
        }
      } else if (wasOpen) {
        chosenPerch = null;
        if (coverFallback && typeof document !== 'undefined') {
          coverFallback = false;
          document.body.classList.remove('andy-cover-fallback');
        }
        stage.style.visibility = '';
        if (pads.length) {
          sitting = false;
          sitK = 0;
          const tg = target(0);
          if (!calmMode) startJump(performance.now(), pos, { x: tg.cx, y: tg.top }, false, { dur: 0.55 });
          else {
            st.cur = 0;
            pos.x = tg.cx;
            pos.y = tg.top;
          }
        }
      }
    },
    setLaneInputState({ focused, caretPt, pointTarget }) {
      laneInputFocus = !!focused;
      laneCaretPt = caretPt || null;
      lanePointTarget = pointTarget || null;
      if (focused || pointTarget) {
        lastActive = (performance.now() - t0) / 1000;
      }
    },
    playWelcomeTada() {
      if (FEATURES.ambientSound) sfx.tada();
    },
    suppressSpeedReactions(ms = 1200) {
      suppressUntil = performance.now() + ms;
      vel = 0;
      dz = 0;
      dzPop = false;
    },
    setSound(on) {
      soundOn = !!on;
      if (soundOn && ensureCtx() && ac.state === 'suspended') {
        ac.resume().catch(() => {});
      }
      if (soundOn) sfx.pop();
    },
    setPaused(val) {
      paused = !!val;
      if (!paused) last = performance.now();
    },
  };
}
