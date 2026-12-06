import rig from './rig.json';
import { buildRig } from './buildRig';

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

/**
 * Creates a framework-independent Comic Andy engine instance.
 */
export function createAndy({
  stage,
  shadow,
  thread,
  popEl,
  zzzEl,
  getScroll = () => window.scrollY || 0,
  getPads = () => [],
  reducedMotion = false,
  assetBase = '/andy',
  debug = false,
}) {
  const [RIG_W, RIG_H] = rig.size;
  const [ANCHOR_X] = rig.anchor;
  const THIGH = rig.legLengths.thigh;
  const SHIN = rig.legLengths.shin;
  const SEAT = rig.seatY;
  const HAND = rig.handReach;

  const J = buildRig(stage, assetBase);

  // Props attached to right wrist and torso
  const PR = {};
  const mkProp = (cls, parent) => {
    const d = document.createElement('div');
    d.className = `andy-prop andy-prop-${cls}`;
    d.style.display = 'none';
    parent.appendChild(d);
    return d;
  };
  PR.phone = mkProp('phone', J.wrR);
  PR.pencil = mkProp('pencil', J.wrR);
  PR.pen = mkProp('pen', J.wrR);
  PR.book = mkProp('book', J.torso);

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
    if (!soundOn || !ensureCtx()) return;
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
    if (!soundOn || !ensureCtx()) return;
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
    thud: () => {
      tone(150, 45, 0.22, 'sine', 0.5);
      noise(0.08, 400, 120, 0.12);
    },
    boing: () => tone(220, 520, 0.16, 'triangle', 0.18),
    thwip: () => noise(0.2, 900, 4200, 0.22),
    pop: () => tone(520, 880, 0.09, 'square', 0.1),
    huh: () => tone(300, 180, 0.2, 'sawtooth', 0.08),
  };

  // Pose state
  const S = { eyeX: 0, eyeY: 0, headX: 0, headY: 0, blink: 0 };
  function pose(P) {
    const t = P.t || 0;
    const breathe = Math.sin(t * 1.7);
    const shift = Math.sin(t * 0.55);
    const calm = 1 - clamp(((P.fold || 0) + (P.tuck || 0) + (P.up || 0)) * 1.5, 0, 1);

    const liftL = (P.fold || 0) + (P.tuck || 0) + Math.max(0, shift) * 0.1 * calm;
    const liftR = (P.fold || 0) + (P.tuck || 0) + Math.max(0, -shift) * 0.1 * calm;
    const rise = [0, 0];
    const sit = P.sit || 0;

    function leg(i, hip, knee, ankle, thigh, shin, lift, sgn) {
      const sy1 = lerp(clamp(1 - 0.17 * lift, 0.55, 1), 0.42, sit);
      const sy2 = clamp(1 - 0.13 * lift, 0.6, 1);
      const dang = Math.sin(t * 2.4 + (sgn > 0 ? 0 : Math.PI)) * (13 * sit + 6 * (P.dangle || 0));
      tf(hip, 0, 0, lerp(sgn * (2 + shift * 1.1 * calm + 6 * ((P.fold || 0) + (P.tuck || 0))), sgn * 12, sit), 1, 1);
      if (thigh) thigh.style.transform = `scale(1,${sy1.toFixed(3)})`;
      tf(knee, 0, -(1 - sy1) * THIGH, lerp(sgn * (4 + 17 * lift), sgn * 6, sit) + dang, 1, 1);
      if (shin) shin.style.transform = `scale(1,${sy2.toFixed(3)})`;
      tf(ankle, 0, -(1 - sy2) * SHIN, lerp(-sgn * (7 + 12 * lift), -sgn * 2, sit) - dang * 0.5, 1, 1);
      rise[i] = (1 - sy1) * THIGH + (1 - sy2) * SHIN;
    }
    leg(0, J.hipL, J.kneeL, J.ankleL, J.thighL, J.shinL, liftL, 1);
    leg(1, J.hipR, J.kneeR, J.ankleR, J.thighR, J.shinR, liftR, -1);

    function arm(sh, el, wr, sgn, w, p, up, ph, o) {
      const sway = (2.4 + Math.sin(t * 0.9 + ph) * 1.6) * calm;
      const pa = 60 + Math.sin(t * 6 + ph) * 3;
      let s = lerp(lerp(lerp(sway, 26, w || 0), pa, p || 0), 128, up || 0);
      let e = lerp(lerp(lerp(-(9 + Math.sin(t * 1.1 + ph) * 3 * calm), -82, w || 0), -5, p || 0), -22, up || 0);
      let r = lerp(Math.sin(t * 1.3 + ph) * 3 * calm, -14, w || 0) - 4 * (p || 0) * Math.sin(t * 6);
      s = lerp(s, 20, sit);
      e = lerp(e, -22, sit);
      if (o && o.w > 0) {
        s = lerp(s, o.s, o.w);
        e = lerp(e, o.e, o.w);
        r = lerp(r, o.r || 0, o.w);
      }
      tf(sh, 0, 0, sgn * s, 1, 1);
      tf(el, 0, 0, sgn * e, 1, 1);
      tf(wr, 0, 0, sgn * r, 1, 1);
    }
    arm(J.shL, J.elL, J.wrL, 1, P.wL, P.pL, P.up, 0, P.oL);
    arm(J.shR, J.elR, J.wrR, -1, P.wR, P.pR, P.up, 1.3, P.oR);

    const bob = breathe * 2.2 * calm;
    const twist =
      (P.lean || 0) +
      shift * 0.9 * calm +
      (P.yaw || 0) * 3.5 +
      Math.sin(t * 1.2) * 1.6 * sit +
      (P.peek || 0) * 4 +
      (P.sleep || 0) * 3 +
      Math.sin(t * 9) * 5 * (P.dizzy || 0);
    const sq = 1 + breathe * 0.008 * calm;
    tf(J.torso, 0, bob, twist, 1, sq);
    const headRot =
      -twist * 0.7 +
      S.headX * 9 +
      (P.yaw || 0) * 7 +
      Math.sin(t * 0.8) * 1.2 * calm +
      (P.peek || 0) * 6 +
      (P.sleep || 0) * 17 +
      Math.sin(t * 8) * 6 * (P.dizzy || 0);
    tf(J.head, S.headX * 3 + (P.yaw || 0) * 7, S.headY * 4 - bob * 0.3 + (P.sleep || 0) * 8, headRot, 1, 1);

    const ex = S.eyeX * 3.4;
    const ey = S.eyeY * 2.1;
    if (J.irisL) J.irisL.style.transform = `translate(${ex.toFixed(2)}px,${ey.toFixed(2)}px)`;
    if (J.irisR) J.irisR.style.transform = `translate(${ex.toFixed(2)}px,${ey.toFixed(2)}px)`;
    const lidS = `scaleY(${Math.max(0.001, clamp(S.blink, 0, 1)).toFixed(3)})`;
    if (J.lidL) J.lidL.style.transform = lidS;
    if (J.lidR) J.lidR.style.transform = lidS;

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

    // Ensure document order top-to-bottom
    measured.sort((a, b) => a.top - b.top);
    pads = measured;

    // Re-attach pad ResizeObservers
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
  const ptr = { x: -999, y: -999, t: -99 };
  const t0 = performance.now();
  let last = t0;
  let suppressUntil = 0;
  let running = false;
  let paused = false;
  let rafId = 0;
  let lastIdleFrame = 0;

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
  };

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
    if (reducedMotion || !popEl) return;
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

  function frame(now) {
    if (!running) return;
    rafId = requestAnimationFrame(frame);

    if (paused || document.hidden || debugState.hold) return;

    // Throttle to ~30fps when asleep or in reduced motion while standing
    const isSleepingIdle = st.mode === 'stand' && sleepK > 0.99;
    if ((isSleepingIdle || (reducedMotion && st.mode === 'stand')) && now - lastIdleFrame < 32) {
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

    if (Math.abs(dy) > 0.4) lastActive = t;
    if (!pads.length) return;

    const idle = t - lastActive + (debugState.idleBoost || 0);
    if (idle < 0.8) hangDone = false;

    let want = wantIndex(sy, st.cur >= 0 ? st.cur : 0);
    if (pinned >= 0) {
      const ptp = pads[pinned] ? pads[pinned].top - sy : -999;
      if (ptp < 0.45 * RIG_H * k || ptp > vh - 6) pinned = -1;
      else want = pinned;
    }
    if ((st.mode === 'jump' && st.toHang) || st.mode === 'hang') {
      if (!refreshWord(sy) && st.mode === 'hang') st.release = true;
    }
    const ch = RIG_H * k;
    const cwp = RIG_W * k;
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
      st.pend = want;
      const tg = target(want);
      pos.x = tg.cx;
      pos.y = sy - ch * 1.4;
      startJump(now, pos, { x: tg.cx, y: tg.top }, true);
    }

    if (reducedMotion && st.mode !== 'stand') {
      st.mode = 'stand';
      st.cur = want;
      const rt = target(want);
      pos.x = rt.cx;
      pos.y = rt.top;
    }

    const c = target(Math.max(st.cur, 0));
    const act = st.mode === 'stand' || st.mode === 'land' ? c.act || '' : '';
    let actOn =
      act &&
      t - landT > 0.7 &&
      t - landT < (act === 'write' ? 999 : act === 'wave' ? 3.2 : 6.5) &&
      idle < 4.4 &&
      sitK < 0.2 + (act === 'write' ? 1 : 0);
    if (act === 'write' && st.mode === 'stand' && t - landT > 0.8 && !reducedMotion) {
      actOn = idle < 40;
    }

    if (st.mode === 'stand') {
      if (!reducedMotion) {
        sitting = idle > 4.5 || (act === 'write' && actOn);
        if (idle < 0.8 && !(act === 'write' && actOn)) sitting = false;
      }
      sitK += ((sitting ? 1 : 0) - sitK) * (1 - Math.exp(-dt * (sitting ? 5 : 11)));
      if (sitK < 0.002) sitK = 0;
      const sp = standPos(c);
      pos.x = sp.x;
      pos.y = sp.y;
      P.sit = sitK;

      if (want !== st.cur && !reducedMotion) {
        sitting = false;
        st.mode = 'crouch';
        st.t0 = now;
        st.pend = want;
      } else if (
        sitting &&
        sitK > 0.97 &&
        idle > 11 &&
        idle < 20 &&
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
      } else if (reducedMotion && want !== st.cur) {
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
      if (st.toSeat) {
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
        pos.x = lerp(st.from.x, Ex, smooth(u));
        let arc = st.fall ? 0 : st.hop ? ch * 0.35 : Math.max(ch * 0.55, Math.abs(Ey - st.from.y) * 0.12);
        if (st.toHang) arc = ch * 0.15;
        pos.y = lerp(st.from.y, Ey, st.fall ? u * u : u) - arc * 4 * u * (1 - u);
        P.tuck = (st.toHang ? 0.6 : 1.5) * Math.pow(Math.sin(Math.PI * u), 0.6);
        P.up = st.fall ? 0.9 : st.toHang ? 0.2 : 0.5 + 0.5 * Math.sin(Math.PI * u);
        if (st.toHang) {
          const gl = st.hangA.gripL;
          const go = { w: smooth((u - 0.4) * 2), s: 178, e: -3, r: 0 };
          if (gl) P.oL = go;
          else P.oR = go;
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
          } else if (st.manual) {
            st.cur = want;
            offX = Ex - pads[want].cx;
          } else {
            st.cur = want;
            offX = 0;
          }
          sitting = false;
          G.pointed = false;
          G.tgt = [0, 0, 0, 0];
          G.next = t + 0.9;
          const pe = pads[st.cur] && pads[st.cur].el;
          if (pe && pe.animate && !reducedMotion) {
            pe.animate(
              [{ translate: '0 0' }, { translate: '0 7px', offset: 0.3 }, { translate: '0 0' }],
              { duration: 300, easing: 'ease-out' }
            );
          }
          pop(pos.x, pos.y - sy);
          sfx.thud();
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
        P.oL = { w: wv, s: 152, e: -12 + Math.sin(t * 11) * 26, r: 0 };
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
      const grip = { w: 1, s: 178, e: -3, r: 0 };
      const fa2 = Math.floor(th / 3.2) % 3;
      let free = null;
      if (fa2 === 0) free = { w: 1, s: 62 + Math.sin(th * 5) * 3, e: -5, r: 0 };
      else if (fa2 === 1) free = { w: 1, s: 150, e: -12 + Math.sin(th * 9) * 26, r: 0 };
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
      } else if (!isWord && idle > 20) {
        const cs = target(st.cur);
        st.hangKind = '';
        startJump(now, pos, { x: cs.sitX, y: cs.top + (RIG_H - SEAT) * k }, false, { toSeat: true, dur: 0.45 });
      }
    }

    if (st.mode === 'stand') sqY += (1 - sqY) * 0.3;

    // Acts
    const actTarget = actOn && st.mode === 'stand' && !reducedMotion ? 1 : 0;
    aw += (actTarget - aw) * (1 - Math.exp(-dt * 6));
    const nowAct = aw > 0.02 ? act : '';
    if (nowAct === 'wave') {
      P.oL = { w: aw, s: 152, e: -12 + Math.sin(t * 9) * 26, r: 0 };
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
      lookTX = 0;
      lookTY = 0.9;
    }
    const actBusy = aw > 0.3;

    // Standing gestures
    if (st.mode === 'stand' && t > G.next && sitK < 0.2 && !actBusy && !reducedMotion) pickGesture(t);
    const gk = 1 - Math.exp(-dt * 7);
    const gActive = !reducedMotion && (((st.mode === 'stand' && sitK < 0.3 && !actBusy) || st.mode === 'land'));
    const tgt = gActive ? G.tgt : [0, 0, 0, 0];
    G.wL += (tgt[0] - G.wL) * gk;
    G.wR += (tgt[1] - G.wR) * gk;
    G.pL += (tgt[2] - G.pL) * gk;
    G.pR += (tgt[3] - G.pR) * gk;
    G.yaw += ((gActive ? G.tYaw : 0) - G.yaw) * gk;
    P.wL = G.wL;
    P.wR = G.wR;
    P.pL = G.pL;
    P.pR = G.pR;
    if (gActive) P.yaw = G.yaw;

    // Fast scrolling dizziness
    const fast = !suppressed && !reducedMotion && Math.abs(vel) > 22 ? 1 : 0;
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
    const sleepT = !reducedMotion && st.mode === 'stand' && sitK > 0.95 && idle > 22 ? 1 : 0;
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
      } else {
        zzzEl.classList.remove('on');
      }
    }

    // Peek over box edge
    const overBox =
      !reducedMotion &&
      st.mode === 'stand' &&
      !actBusy &&
      t - ptr.t < 2.5 &&
      ptr.x > c.left &&
      ptr.x < c.right &&
      ptr.y > c.top - sy &&
      ptr.y < c.bot - sy;
    peek += ((overBox ? 1 : 0) - peek) * 0.1;
    P.peek = peek;

    // Gaze & blink
    const calmMode = (st.mode === 'stand' || st.mode === 'hang') && !actBusy;
    if (calmMode && t - ptr.t < 2.5 && !reducedMotion) {
      const hxp = pos.x;
      const hyp = pos.y - sy - ch * (st.mode === 'hang' ? 0.85 : 0.9 - sitK * 0.35);
      lookTX = clamp((ptr.x - hxp) / (vw * 0.3), -1, 1);
      lookTY = clamp((ptr.y - hyp) / (vh * 0.3), -1, 1);
      nextGlance = t + 0.6;
    } else if (t > nextGlance && calmMode && !reducedMotion) {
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
    S.eyeX += (lookTX - S.eyeX) * 0.28;
    if (st.mode !== 'jump') S.eyeY += (lookTY - S.eyeY) * 0.28;
    S.headX += (S.eyeX - S.headX) * 0.05;
    S.headY += (S.eyeY - S.headY) * 0.05;

    if (t > nextBlink) {
      blinkStart = t;
      nextBlink = t + 1.8 + Math.random() * 3.4;
      if (Math.random() < 0.2) nextBlink = t + 0.28;
    }
    const bt = (t - blinkStart) / 0.2;
    S.blink = bt >= 0 && bt <= 1 ? Math.sin(bt * Math.PI) : 0;
    if (sleepK > 0.4) S.blink = Math.max(S.blink, sleepK);

    // Props visibility
    if (J.shR) J.shR.style.zIndex = nowAct === 'phone' || nowAct === 'write' ? '3' : '';
    PR.phone.style.display = prop === 'phone' ? 'block' : 'none';
    PR.pencil.style.display = prop === 'pencil' ? 'block' : 'none';
    PR.pen.style.display = prop === 'pen' ? 'block' : 'none';
    PR.book.style.display = nowAct === 'write' ? 'block' : 'none';

    const rise = pose(P);

    const vyFeet = pos.y - sy + (planted && sitK < 0.01 ? rise * k : 0);
    const yawS = 1 - 0.09 * Math.abs(P.yaw);
    rot = rotNow;
    stage.style.transform = `translate3d(${pos.x.toFixed(1)}px,${vyFeet.toFixed(1)}px,0) rotate(${(lean * 0.3 + rot).toFixed(2)}deg) scale(${(k * yawS * squashX).toFixed(4)},${(k * sqY * stretch).toFixed(4)}) translate(-${ANCHOR_X}px,-${RIG_H}px)`;

    if (webHand) {
      const hv = rotv(HAND.x * k, -HAND.y * k, rot + lean * 0.3);
      const wu = clamp((now - st.t0) / 1000 / st.dur, 0, 1);
      const tw3 = target(want);
      const A = st.toHang && st.hangA ? { x: st.hangA.x, y: st.hangA.y } : { x: tw3.free > 0 ? tw3.right : tw3.left, y: tw3.top };
      drawThread(A.x, A.y - sy, pos.x + hv.x, vyFeet + hv.y, (1 - smooth((wu - 0.7) * 3.3)).toFixed(2));
      thr = 1;
    }
    if (!thr) thread.style.opacity = 0;

    const gy = ground.top - sy;
    const alt = Math.max(0, gy - (pos.y - sy));
    const sc = 1 / (1 + alt / (ch * 0.9));
    shadow.style.transform = `translate3d(${pos.x.toFixed(1)}px,${(gy + 2).toFixed(1)}px,0) scale(${(k * 1.9 * sc).toFixed(3)},${(k * 1.9 * sc).toFixed(3)})`;
    shadow.style.opacity = st.mode === 'hang' || (st.mode === 'jump' && st.web) ? 0 : ((0.35 + 0.65 * sc) * (1 - sitK)).toFixed(2);
  }

  // ---- tapping ----
  // Only a clean tap counts (ends quickly, barely moved, page did not scroll), so touch scrolling never triggers it.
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
    if (reducedMotion || !pads.length || paused) return;
    if (st.mode !== 'stand' && st.mode !== 'land' && st.mode !== 'hang') return;

    if (e.target && e.target.closest && e.target.closest(INTERACTIVE)) return;

    const sy = getScroll() || 0;
    const ch = RIG_H * k;
    const cw = RIG_W * k;
    const x = e.clientX;
    const y = e.clientY;
    const inChar = Math.abs(x - pos.x) < cw * 0.55 && y > pos.y - sy - ch && y < pos.y - sy + 8;

    if (inChar) {
      if (st.mode === 'stand') {
        reactStart(now, ['wave', 'flex', 'flip'][Math.floor(Math.random() * 3)]);
        lastActive = tNow;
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

  let down = null;

  // Event listeners
  const onPointerMove = (e) => {
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    ptr.t = (performance.now() - t0) / 1000;
  };

  const onPointerDown = (e) => {
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    ptr.t = (performance.now() - t0) / 1000;
    down = { x: e.clientX, y: e.clientY, t: performance.now(), sy: getScroll() || 0, target: e.target };
  };

  const onPointerCancel = () => {
    down = null;
  };

  const onPointerUp = (e) => {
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

  const onVisibility = () => {
    last = performance.now();
  };

  const onImgLoad = (e) => {
    if (e.target && (e.target.tagName === 'IMG' || e.target.tagName === 'VIDEO')) {
      scheduleMeasure();
    }
  };

  let padResizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    padResizeObserver = new ResizeObserver(scheduleMeasure);
  }

  let fontDisposed = false;

  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    measureNow();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointercancel', onPointerCancel);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', scheduleMeasure);
    window.addEventListener('orientationchange', scheduleMeasure);
    window.addEventListener('load', scheduleMeasure);
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('load', onImgLoad, true);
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
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointercancel', onPointerCancel);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('resize', scheduleMeasure);
    window.removeEventListener('orientationchange', scheduleMeasure);
    window.removeEventListener('load', scheduleMeasure);
    document.removeEventListener('visibilitychange', onVisibility);
    document.removeEventListener('load', onImgLoad, true);
    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', scheduleMeasure);
    }
    if (padResizeObserver) padResizeObserver.disconnect();
  }

  function destroy() {
    fontDisposed = true;
    stop();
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
