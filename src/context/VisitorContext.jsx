import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

export const VISITOR_STORAGE_KEY = 'ay_visitor_v1';
const LEGACY_NAME_KEY = 'visitor_name';

/**
 * Sanitize a visitor name:
 * - strip control characters and < > { }
 * - collapse repeated whitespace and trim
 * - truncate safely to 20 code points
 */
export function sanitizeVisitorName(raw) {
  if (typeof raw !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  const stripped = raw.replace(/[\u0000-\u001F\u007F<>{}]/g, '');
  const collapsed = stripped.replace(/\s+/g, ' ').trim();
  const chars = Array.from(collapsed);
  if (chars.length <= 20) return collapsed;
  return chars.slice(0, 20).join('').trim();
}

function safeReadStorage() {
  const empty = { name: '', intent: '', lastVisit: null, lastTrackId: null };
  try {
    if (typeof window === 'undefined' || !window.localStorage) return empty;
    const raw = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        name: sanitizeVisitorName(parsed.name || ''),
        intent: typeof parsed.intent === 'string' ? parsed.intent : '',
        lastVisit: typeof parsed.lastVisit === 'string' ? parsed.lastVisit : null,
        lastTrackId: typeof parsed.lastTrackId === 'string' ? parsed.lastTrackId : null,
      };
    }
    // Migrate legacy key if present
    const legacy = window.localStorage.getItem(LEGACY_NAME_KEY);
    if (legacy) {
      const migratedName = sanitizeVisitorName(legacy);
      const next = { ...empty, name: migratedName };
      try {
        window.localStorage.setItem(VISITOR_STORAGE_KEY, JSON.stringify(next));
        window.localStorage.removeItem(LEGACY_NAME_KEY);
      } catch (e) {}
      return next;
    }
  } catch (e) {
    // Private mode / blocked storage: gracefully fall back to in-memory state
  }
  return empty;
}

function safeWriteStorage(data) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(VISITOR_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    // Ignore blocked storage
  }
}

const VisitorContext = createContext(null);

export const VisitorProvider = ({ children }) => {
  const initialRef = useRef(null);
  if (initialRef.current === null) {
    initialRef.current = safeReadStorage();
  }

  const [visitor, setVisitor] = useState(initialRef.current);
  const [isReturning] = useState(() => Boolean(initialRef.current.name));
  const [previousTrackId] = useState(() => initialRef.current.lastTrackId);

  // Prompt modal state ("not you?" or re-opening prompt)
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const promptTriggerRef = useRef(null);

  // Phase 2: "Choose Your Path" modal & intent micro-interactions
  const [isPathOpen, setIsPathOpen] = useState(false);
  const [hiringPulse, setHiringPulse] = useState(false);
  const [justLookingTip, setJustLookingTip] = useState(false);

  // Live Spotify track state (set only when real API succeeds)
  const [liveTrack, setLiveTrack] = useState(null);

  const persist = useCallback((updater) => {
    setVisitor((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      safeWriteStorage(next);
      return next;
    });
  }, []);

  const setName = useCallback((rawName) => {
    const clean = sanitizeVisitorName(rawName);
    persist((prev) => ({
      ...prev,
      name: clean,
      lastVisit: new Date().toISOString(),
    }));
    return clean;
  }, [persist]);

  const setIntent = useCallback((intent) => {
    persist((prev) => ({ ...prev, intent: intent || '' }));
  }, [persist]);

  const setLastVisit = useCallback((ts) => {
    persist((prev) => ({ ...prev, lastVisit: ts || new Date().toISOString() }));
  }, [persist]);

  const setLastTrackId = useCallback((trackId) => {
    if (!trackId) return;
    persist((prev) => ({ ...prev, lastTrackId: trackId }));
  }, [persist]);

  const clearVisitor = useCallback(() => {
    persist((prev) => ({
      ...prev,
      name: '',
      intent: '',
    }));
  }, [persist]);

  const openPrompt = useCallback((triggerEl = null) => {
    if (triggerEl) promptTriggerRef.current = triggerEl;
    setIsPromptOpen(true);
  }, []);

  const closePrompt = useCallback(() => {
    setIsPromptOpen(false);
    const el = promptTriggerRef.current;
    if (el && typeof el.focus === 'function') {
      setTimeout(() => el.focus(), 0);
    }
  }, []);

  const openPath = useCallback(() => setIsPathOpen(true), []);
  const closePath = useCallback(() => setIsPathOpen(false), []);

  const displayName = visitor.name || 'friend';

  const triggerSayHi = useCallback((customStarter = null) => {
    const contactEl = document.getElementById('contact');
    if (contactEl && typeof contactEl.scrollIntoView === 'function') {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => {
      const msgEl = document.getElementById('contact-msg');
      if (msgEl) {
        if (!msgEl.value || !msgEl.value.trim()) {
          const starter = customStarter || `Hi Andy, it's ${displayName}, `;
          const nativeSetter = Object.getOwnPropertyDescriptor(
            window.HTMLTextAreaElement.prototype,
            'value'
          )?.set;
          if (nativeSetter) {
            nativeSetter.call(msgEl, starter);
          } else {
            msgEl.value = starter;
          }
          msgEl.dispatchEvent(new Event('input', { bubbles: true }));
        }
        msgEl.focus();
        if (typeof msgEl.setSelectionRange === 'function') {
          const len = msgEl.value.length;
          msgEl.setSelectionRange(len, len);
        }
      }
    }, 120);
  }, [displayName]);

  const value = {
    name: visitor.name,
    hasName: Boolean(visitor.name),
    displayName,
    intent: visitor.intent,
    lastVisit: visitor.lastVisit,
    lastTrackId: visitor.lastTrackId,
    previousTrackId,
    isReturning,
    liveTrack,
    setLiveTrack,
    setName,
    setIntent,
    setLastVisit,
    setLastTrackId,
    clearVisitor,
    isPromptOpen,
    openPrompt,
    closePrompt,
    isPathOpen,
    openPath,
    closePath,
    hiringPulse,
    setHiringPulse,
    justLookingTip,
    setJustLookingTip,
    triggerSayHi,
  };

  return <VisitorContext.Provider value={value}>{children}</VisitorContext.Provider>;
};

export function useVisitor() {
  const ctx = useContext(VisitorContext);
  if (!ctx) {
    // Safe fallback if rendered isolated in a unit test without Provider
    return {
      name: '',
      hasName: false,
      displayName: 'friend',
      intent: '',
      lastVisit: null,
      lastTrackId: null,
      previousTrackId: null,
      isReturning: false,
      liveTrack: null,
      setLiveTrack: () => {},
      setName: () => '',
      setIntent: () => {},
      setLastVisit: () => {},
      setLastTrackId: () => {},
      clearVisitor: () => {},
      isPromptOpen: false,
      openPrompt: () => {},
      closePrompt: () => {},
      isPathOpen: false,
      openPath: () => {},
      closePath: () => {},
      hiringPulse: false,
      setHiringPulse: () => {},
      justLookingTip: false,
      setJustLookingTip: () => {},
      triggerSayHi: () => {},
    };
  }
  return ctx;
}
