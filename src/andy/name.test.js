import { cleanName } from './name';

describe('cleanName', () => {
  test('rejects empty and whitespace-only strings', () => {
    expect(cleanName('')).toEqual({ name: '', stripped: false, truncated: false, empty: true });
    expect(cleanName('   \t\n  ')).toEqual({ name: '', stripped: true, truncated: false, empty: true });
    expect(cleanName(null).empty).toBe(true);
  });

  test('collapses whitespace and trims', () => {
    expect(cleanName('  sarah   jane  ')).toEqual({
      name: 'Sarah Jane',
      stripped: false,
      truncated: false,
      empty: false,
    });
  });

  test('title-cases only when all lowercase', () => {
    expect(cleanName('sarah').name).toBe('Sarah');
    expect(cleanName('McDonald').name).toBe('McDonald');
    expect(cleanName('ANDY').name).toBe('ANDY');
  });

  test('strips control chars and HTML-looking punctuation safely', () => {
    const xss1 = cleanName('<img src=x onerror=window.__pwned=1>');
    expect(xss1.stripped).toBe(true);
    expect(xss1.name).not.toContain('<');
    expect(xss1.name).not.toContain('>');
    expect(xss1.name).not.toContain('=');

    const xss2 = cleanName('"><script>window.__pwned=1</script>');
    expect(xss2.stripped).toBe(true);
    expect(xss2.name).not.toContain('<');

    const ctrl = cleanName('bob\u0000\u001F');
    expect(ctrl.stripped).toBe(true);
    expect(ctrl.name).toBe('Bob');
  });

  test('preserves accents, hyphens, apostrophes, periods, and RTL text', () => {
    expect(cleanName("o'connor-smith jr.").name).toBe("O'Connor-Smith Jr.");
    expect(cleanName('José María').name).toBe('José María');
    expect(cleanName('مريم').name).toBe('مريم');
  });

  test('counts by code points (24 max) including emoji', () => {
    const exact24 = 'Abcdefghij1234567890abcd';
    expect(cleanName(exact24)).toEqual({
      name: exact24,
      stripped: false,
      truncated: false,
      empty: false,
    });

    const over40 = 'a'.repeat(40);
    const res = cleanName(over40);
    expect(res.truncated).toBe(true);
    expect(Array.from(res.name).length).toBe(24);

    // Emoji outside allowed set are stripped; accented multi-unit code points stay <= 24
    const accented = 'e\u0301'.repeat(25);
    const accRes = cleanName(accented);
    expect(accRes.truncated).toBe(true);
    expect(Array.from(accRes.name).length).toBe(24);
  });
});
