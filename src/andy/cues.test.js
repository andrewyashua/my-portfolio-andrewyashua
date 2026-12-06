import { createCueManager } from './cues';

describe('createCueManager', () => {
  test('higher priority preempts interruptible lower priority', () => {
    const mgr = createCueManager();
    const ended = [];
    expect(mgr.cue('ambient', { priority: 0, interruptible: true, dur: 2000, onEnd: () => ended.push('ambient') }, 100)).toBe(true);
    expect(mgr.getActive().id).toBe('ambient');

    expect(mgr.cue('scene', { priority: 50, dur: 1000 }, 200)).toBe(true);
    expect(mgr.getActive().id).toBe('scene');
    expect(ended).toEqual(['ambient']);
  });

  test('non-interruptible active cue blocks preemption', () => {
    const mgr = createCueManager();
    expect(mgr.cue('locked', { priority: 20, interruptible: false, dur: 1000 }, 100)).toBe(true);
    expect(mgr.cue('scene', { priority: 50, dur: 1000 }, 200)).toBe(false);
    expect(mgr.getActive().id).toBe('locked');
  });

  test('enforces per-cue cooldown', () => {
    const mgr = createCueManager();
    expect(mgr.cue('hover', { priority: 30, dur: 500, cooldown: 2000 }, 100)).toBe(true);
    mgr.tick(700, 0.016, {});
    expect(mgr.getActive()).toBeNull();
    expect(mgr.cue('hover', { priority: 30, dur: 500, cooldown: 2000 }, 1000)).toBe(false);
    expect(mgr.cue('hover', { priority: 30, dur: 500, cooldown: 2000 }, 2200)).toBe(true);
  });

  test('queues while cannot run and drops after 1.5s', () => {
    let allowed = false;
    const mgr = createCueManager({ canRun: () => allowed });
    expect(mgr.cue('queued', { priority: 50, dur: 1000 }, 100)).toBe(true);
    expect(mgr.getActive()).toBeNull();
    expect(mgr.getQueueLength()).toBe(1);

    // Still blocked after 1.6s -> dropped
    mgr.tick(1700, 0.016, {});
    expect(mgr.getQueueLength()).toBe(0);

    // Queued at 2000, allowed at 2500 -> runs
    mgr.cue('queued2', { priority: 50, dur: 1000 }, 2000);
    allowed = true;
    mgr.tick(2500, 0.016, {});
    expect(mgr.getActive().id).toBe('queued2');
  });
});
