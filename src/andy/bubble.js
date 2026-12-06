import { TIMINGS } from './config';

/**
 * Manages Andy's comic speech bubble and single visually-hidden aria-live region.
 * Uses textContent only (safe against XSS).
 */
export function createBubbleManager({ bubbleEl, textEl, liveEl, onPopSound = () => {} }) {
  const queue = [];
  let active = null; // { text, expiresAt, tone, priority, id }
  let lastChatterAt = 0;
  const chatterTimestamps = [];
  let lastAnnounced = '';
  let lastAnnounceAt = 0;

  function canChatter(now) {
    if (now - lastChatterAt < TIMINGS.chatterMinGapMs) return false;
    while (chatterTimestamps.length && now - chatterTimestamps[0] > 60000) {
      chatterTimestamps.shift();
    }
    return chatterTimestamps.length < TIMINGS.chatterMaxPerMin;
  }

  function announce(text, now) {
    if (!liveEl || !text) return;
    if (text === lastAnnounced && now - lastAnnounceAt < 2500) return;
    lastAnnounced = text;
    lastAnnounceAt = now;
    liveEl.textContent = '';
    // Slight defer so screen readers re-announce if needed
    window.setTimeout(() => {
      if (liveEl) liveEl.textContent = text;
    }, 20);
  }

  function show(item, now) {
    active = {
      text: item.text,
      expiresAt: now + (item.ms || 2600),
      tone: item.tone || 'normal',
      priority: item.priority || 0,
      id: item.id || '',
    };
    if (textEl) textEl.textContent = item.text;
    if (bubbleEl) {
      bubbleEl.dataset.tone = active.tone;
      bubbleEl.classList.add('is-open');
    }
    announce(item.text, now);
    onPopSound();
  }

  function say(text, opts = {}) {
    if (!text || typeof text !== 'string') return false;
    const now = performance.now();
    const priority = opts.priority ?? 0;
    const bypassBudget = Boolean(opts.bypassBudget || priority >= 50);

    if (!bypassBudget && priority === 0) {
      if (!canChatter(now)) return false;
      lastChatterAt = now;
      chatterTimestamps.push(now);
    }

    const item = {
      text,
      ms: opts.ms ?? 2600,
      tone: opts.tone ?? 'normal',
      priority,
      id: opts.id || '',
    };

    if (!active || priority > active.priority || opts.replace) {
      show(item, now);
      return true;
    }

    if (queue.length >= 3) {
      // Drop the oldest low-priority item
      let dropIdx = 0;
      for (let i = 1; i < queue.length; i++) {
        if (queue[i].priority < queue[dropIdx].priority) dropIdx = i;
      }
      queue.splice(dropIdx, 1);
    }
    queue.push(item);
    return true;
  }

  function clear() {
    active = null;
    queue.length = 0;
    if (bubbleEl) bubbleEl.classList.remove('is-open');
  }

  function update(now, posX, headTopY, headBottomY, vw, vh) {
    if (active && now >= active.expiresAt) {
      active = null;
      if (queue.length > 0) {
        queue.sort((a, b) => b.priority - a.priority);
        show(queue.shift(), now);
      } else if (bubbleEl) {
        bubbleEl.classList.remove('is-open');
      }
    }

    if (!active || !bubbleEl) return;

    const bw = bubbleEl.offsetWidth || 180;
    const bh = bubbleEl.offsetHeight || 48;
    const margin = 12;
    const clampedX = Math.max(bw / 2 + margin, Math.min(vw - bw / 2 - margin, posX));
    const flipBelow = headTopY - bh - 18 < 54;
    const y = flipBelow ? Math.min(vh - bh - margin, headBottomY + 14) : Math.max(margin, headTopY - bh - 14);

    bubbleEl.classList.toggle('is-below', flipBelow);
    bubbleEl.style.transform = `translate3d(${(clampedX - bw / 2).toFixed(1)}px,${y.toFixed(1)}px,0)`;
  }

  return {
    say,
    clear,
    update,
    isActive: () => Boolean(active),
  };
}
