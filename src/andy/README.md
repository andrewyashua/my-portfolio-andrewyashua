# Comic Andy Module

Self-contained rigged comic character and personality layer for `andyashua.netlify.app`.

## Architecture

- `rig.json` — Rig geometry, pivots, draw-order tree, and SVG eye markup
- `buildRig.js` — Builds the nested joint DOM tree
- `engine.js` — `requestAnimationFrame` state machine, physics, tap/drag/dodge, and cue integration
- `acts.js` — Time-keyed pose track library (`ACTS`) and `aimArmToPoint`
- `props.js` — Inline SVG/CSS props attached to `wrR`, `torso`, and `head`
- `cues.js` — Priority-based cue arbitration (`0..60`) with cooldowns and 1.5s air queue
- `bubble.js` — Speech bubble manager + single `aria-live="polite"` announcer + chatter budget
- `name.js` — Safe visitor name sanitizer (24 code-point limit, control/HTML stripping, title-case)
- `storage.js` — Safe `localStorage`/`sessionStorage` wrappers with in-memory fallback
- `config.js` — `FEATURES` flags, `TIMINGS`, `NAME_EASTER_EGGS`, `SOCIAL_HOST_MAP`, `SEASONS`, `BIRTHDAY`, `QUIPS`
- `lab.jsx` — Dev-only tuning panel (`?andy=lab` when `NODE_ENV !== 'production'`)
- `Andy.jsx` — React portal wrapper, overlay observer, `useAndy()` hook, Sound & Andy on/off toggles

## Data Attributes

- `data-andy-pad` — Marks an element's top edge as a landing pad
- `data-andy-act="wave|phone|draw|write"` — Act played when Andy lands on that pad
- `data-andy="project"` — Project card (hover/focus points at it)
- `data-andy-fav` — Favourite project card (triggers `thumbsUp`)
- `data-andy-cta` — Primary CTA (excited point)
- `data-andy-read` — Text block for idle read-along gaze scanning
- `data-andy-target="hiring|collab|looking"` — Follow-up target pointed to after lane selection
- `data-andy-ignore` — Prevents tap/hover cues on that element
- `data-andy-lane-card` — Marks the lane selection modal so Andy sits on it instead of hiding

## URL Flags

- `?andy-debug` — Exposes `window.__andy` in production
- `?andy=lab` — Opens the Dev Lab panel (dev mode only)
- `?andy=calm` — Forces calm / reduced-motion mode
- `?andy=off` — Disables Andy completely

## `window.__andy` Debug Hooks

- `st` — Live state object (`{ mode, cur, hangKind, ... }`)
- `pos` — Soles position `{ x, y }` in page coordinates
- `pinned()` — Currently pinned pad index (`-1` if none)
- `idleBoost` — Number of seconds added to the idle clock
- `hold` — Set `true` to freeze the animation loop
- `pose(params)` — Apply raw pose params directly
- `react(kind)` — Trigger `'wave' | 'flex' | 'flip'`
- `cue(id, opts)` — Trigger any cue/act from `ACTS`
- `say(text, opts)` — Display a speech bubble and announce via `aria-live`
- `forget()` — Clear `andy:*` storage keys and reset visitor name
- `busy(val)` — Toggle loading state (`thumbTwiddle` / `"Loading…"`)
- `state()` — Snapshot `{ mode, cur, pinned, hangKind, cue, sitting, sleeping, dragging, calmMode }`
