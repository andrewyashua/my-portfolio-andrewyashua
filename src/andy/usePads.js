/**
 * Helper to mark any element as a landing pad for Comic Andy.
 *
 * @param {object} [options]
 * @param {'wave'|'phone'|'draw'|'write'|''} [options.act]
 * @returns {object}
 */
export function andyPad({ act = '' } = {}) {
  const attrs = { 'data-andy-pad': 'true' };
  if (act) attrs['data-andy-act'] = act;
  return attrs;
}

/**
 * Collects all active pads in document order.
 *
 * @param {ParentNode} [root=document]
 * @returns {HTMLElement[]}
 */
export function collectPads(root = document) {
  if (!root || typeof root.querySelectorAll !== 'function') return [];
  return Array.from(root.querySelectorAll('[data-andy-pad]'));
}
