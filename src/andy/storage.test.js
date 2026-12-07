import { storage, STORAGE_KEYS } from './storage';

describe('storage', () => {
  test('works when localStorage and sessionStorage throw', () => {
    const origLocal = Object.getOwnPropertyDescriptor(window, 'localStorage');
    const origSession = Object.getOwnPropertyDescriptor(window, 'sessionStorage');

    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('Blocked');
      },
    });
    Object.defineProperty(window, 'sessionStorage', {
      configurable: true,
      get() {
        throw new Error('Blocked');
      },
    });

    expect(() => storage.set(STORAGE_KEYS.NAME, 'Sarah')).not.toThrow();
    expect(storage.get(STORAGE_KEYS.NAME)).toBe('Sarah');
    expect(() => storage.setSession(STORAGE_KEYS.GREETED, '1')).not.toThrow();
    expect(storage.getSession(STORAGE_KEYS.GREETED)).toBe('1');
    expect(() => storage.clearAndyKeys()).not.toThrow();
    expect(storage.get(STORAGE_KEYS.NAME)).toBeNull();

    if (origLocal) Object.defineProperty(window, 'localStorage', origLocal);
    if (origSession) Object.defineProperty(window, 'sessionStorage', origSession);
  });
});
