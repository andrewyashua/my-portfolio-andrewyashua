/**
 * Priority-based cue arbitration system so Andy's behaviours never fight each other.
 */

export function createCueManager({ canRun = () => true, onPreempt = () => {} } = {}) {
  let active = null; // { id, priority, interruptible, startedAt, expiresAt, run, onEnd }
  const queue = []; // { id, priority, interruptible, cooldown, dur, queuedAt, run, onEnd }
  const cooldowns = new Map(); // id -> readyAtMs

  function isOnCooldown(id, now) {
    const until = cooldowns.get(id) || 0;
    return now < until;
  }

  function startCue(entry, now) {
    if (active) {
      if (typeof active.onEnd === 'function') active.onEnd();
      onPreempt(active, entry);
    }
    active = {
      id: entry.id,
      priority: entry.priority ?? 0,
      interruptible: entry.interruptible !== false,
      startedAt: now,
      expiresAt: entry.dur ? now + entry.dur : Infinity,
      run: entry.run,
      onEnd: entry.onEnd,
    };
    if (entry.cooldown) {
      cooldowns.set(entry.id, now + entry.cooldown);
    }
  }

  function cue(id, opts = {}, now = performance.now()) {
    const entry = {
      id,
      priority: opts.priority ?? 0,
      interruptible: opts.interruptible !== false,
      cooldown: opts.cooldown ?? 0,
      dur: opts.dur ?? 2000,
      run: opts.run || null,
      onEnd: opts.onEnd || null,
      queuedAt: now,
    };

    if (isOnCooldown(id, now)) return false;

    if (!canRun()) {
      // Queue while in air/jump (max age 1.5s)
      const idx = queue.findIndex((q) => q.id === id);
      if (idx >= 0) queue[idx] = entry;
      else queue.push(entry);
      return true;
    }

    if (active) {
      if (active.id === id && !opts.restart) return false;
      if (entry.priority > active.priority && active.interruptible) {
        startCue(entry, now);
        return true;
      }
      if (entry.priority === active.priority && active.interruptible && opts.replaceSame) {
        startCue(entry, now);
        return true;
      }
      return false;
    }

    startCue(entry, now);
    return true;
  }

  function tick(now, dt, ctx) {
    // Drop expired queued cues (> 1.5s)
    for (let i = queue.length - 1; i >= 0; i--) {
      if (now - queue[i].queuedAt > 1500) {
        queue.splice(i, 1);
      }
    }

    // Drain highest-priority queued cue if we can run now
    if (canRun() && queue.length > 0) {
      queue.sort((a, b) => b.priority - a.priority);
      const next = queue[0];
      if (!active || (next.priority > active.priority && active.interruptible)) {
        queue.shift();
        if (!isOnCooldown(next.id, now)) {
          startCue(next, now);
        }
      }
    }

    if (!active) return null;

    if (now >= active.expiresAt) {
      const done = active;
      active = null;
      if (typeof done.onEnd === 'function') done.onEnd();
      return null;
    }

    if (typeof active.run === 'function') {
      const elapsed = (now - active.startedAt) / 1000;
      const keep = active.run(elapsed, dt, ctx);
      if (keep === false) {
        const done = active;
        active = null;
        if (typeof done.onEnd === 'function') done.onEnd();
        return null;
      }
    }

    return active;
  }

  function clear(minPriority = 0) {
    if (active && active.priority >= minPriority) {
      const done = active;
      active = null;
      if (typeof done.onEnd === 'function') done.onEnd();
    }
  }

  function clearAll() {
    if (active && typeof active.onEnd === 'function') active.onEnd();
    active = null;
    queue.length = 0;
  }

  return {
    cue,
    tick,
    clear,
    clearAll,
    getActive: () => active,
    getQueueLength: () => queue.length,
  };
}
