/**
 * Safe visitor name cleaning and validation.
 * - Trim and collapse internal whitespace
 * - Strip control characters and anything outside letters, marks, digits, space, hyphen, apostrophe, full stop
 * - Max 24 code points (Array.from so emoji/accents count accurately)
 * - Title-case only if the cleaned entry is all lowercase
 * - Reject if empty after cleaning
 */

// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\u0000-\u001F\u007F-\u009F]/g;
const ALLOWED_CHAR_RE = /[\p{L}\p{M}\p{N} '.\-]/u;

export function cleanName(raw) {
  if (typeof raw !== 'string') {
    return { name: '', stripped: false, truncated: false, empty: true };
  }

  const withoutControl = raw.replace(CONTROL_RE, '');
  let stripped = withoutControl !== raw;

  const filteredChars = [];
  for (const ch of Array.from(withoutControl)) {
    if (ALLOWED_CHAR_RE.test(ch)) {
      filteredChars.push(ch);
    } else {
      stripped = true;
    }
  }

  let collapsed = filteredChars.join('').replace(/\s+/g, ' ').trim();
  if (!collapsed) {
    return { name: '', stripped, truncated: false, empty: true };
  }

  const codePoints = Array.from(collapsed);
  let truncated = false;
  if (codePoints.length > 24) {
    collapsed = codePoints.slice(0, 24).join('').trim();
    truncated = true;
  }

  if (!collapsed) {
    return { name: '', stripped, truncated, empty: true };
  }

  // Title-case only if the entry is all lowercase (and has at least one cased letter)
  const hasLower = collapsed !== collapsed.toUpperCase();
  const isAllLower = hasLower && collapsed === collapsed.toLowerCase();
  if (isAllLower) {
    collapsed = collapsed.replace(/(^|\s|[-'])(\p{L})/gu, (_, sep, ch) => sep + ch.toUpperCase());
  }

  return { name: collapsed, stripped, truncated, empty: false };
}
