import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  VisitorProvider,
  useVisitor,
  sanitizeVisitorName,
  VISITOR_STORAGE_KEY,
} from './VisitorContext';
import Navbar from '../components/Navbar';
import MusicBar from '../components/MusicBar';
import VisitorPromptModal from '../components/VisitorPromptModal';
import ChoosePathModal from '../components/ChoosePathModal';
import Hero from '../components/Hero';
import Footer from '../components/Footer';

beforeAll(() => {
  window.IntersectionObserver = class {
    observe() {}
    disconnect() {}
  };
  window.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  window.scrollTo = jest.fn();
});

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe('sanitizeVisitorName & storage resilience', () => {
  test('sanitizes whitespace, dangerous chars, and truncates 28-char name to 20', () => {
    expect(sanitizeVisitorName('  <script>Ada   Lovelace</script>  ')).toBe('scriptAda Lovelace/s');
    const long28 = 'Abcdefghijklmnopqrstuvwxyz12';
    expect(sanitizeVisitorName(long28)).toHaveLength(20);
    expect(sanitizeVisitorName('Ọlámidé')).toBe('Ọlámidé');
    expect(sanitizeVisitorName('Adébáyọ̀')).toBe('Adébáyọ̀');
    expect(sanitizeVisitorName('Chukwuemeka')).toBe('Chukwuemeka');
    expect(sanitizeVisitorName('Ngozi')).toBe('Ngozi');
    expect(sanitizeVisitorName('Zoë')).toBe('Zoë');
    expect(sanitizeVisitorName('A')).toBe('A');
  });

  test('migrates legacy visitor_name key to ay_visitor_v1', () => {
    localStorage.setItem('visitor_name', '  Adébáyọ̀  ');
    const Probe = () => {
      const { name, isReturning } = useVisitor();
      return <span data-testid="probe">{`${name}|${isReturning}`}</span>;
    };
    render(
      <VisitorProvider>
        <Probe />
      </VisitorProvider>
    );
    expect(screen.getByTestId('probe').textContent).toBe('Adébáyọ̀|true');
    expect(localStorage.getItem('visitor_name')).toBeNull();
    expect(JSON.parse(localStorage.getItem(VISITOR_STORAGE_KEY)).name).toBe('Adébáyọ̀');
  });

  test('works in memory when localStorage throws', () => {
    const getSpy = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Blocked');
    });
    const setSpy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Blocked');
    });

    const Probe = () => {
      const { displayName, setName } = useVisitor();
      return (
        <div>
          <span data-testid="dn">{displayName}</span>
          <button type="button" onClick={() => setName('Ọlámidé')}>Set</button>
        </div>
      );
    };

    render(
      <VisitorProvider>
        <Probe />
      </VisitorProvider>
    );

    expect(screen.getByTestId('dn').textContent).toBe('friend');
    fireEvent.click(screen.getByText('Set'));
    expect(screen.getByTestId('dn').textContent).toBe('Ọlámidé');

    getSpy.mockRestore();
    setSpy.mockRestore();
  });
});

describe('Personalization UI & dialogs', () => {
  test('skipped name falls back to friend in greeting and Press Pass', () => {
    render(
      <VisitorProvider>
        <Navbar />
        <Hero />
        <Footer />
      </VisitorProvider>
    );
    expect(screen.getAllByText(/friend/i).length).toBeGreaterThan(0);
  });

  test('"not you?" clears stored name, opens prompt dialog, and ESC closes it', () => {
    localStorage.setItem(
      VISITOR_STORAGE_KEY,
      JSON.stringify({ name: 'Ngozi', intent: '', lastVisit: null, lastTrackId: null })
    );

    render(
      <VisitorProvider>
        <MusicBar />
        <Navbar />
        <VisitorPromptModal />
      </VisitorProvider>
    );

    const resetBtn = screen.getAllByRole('button', { name: /not Ngozi\?/i })[0];
    fireEvent.click(resetBtn);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(VISITOR_STORAGE_KEY)).name).toBe('');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('ChoosePathModal saves intent and highlights Resume when hiring', () => {
    localStorage.setItem(
      VISITOR_STORAGE_KEY,
      JSON.stringify({ name: 'Chukwuemeka', intent: '', lastVisit: null, lastTrackId: null })
    );

    const OpenTrigger = () => {
      const { openPath } = useVisitor();
      return <button type="button" onClick={openPath}>Open Path</button>;
    };

    render(
      <VisitorProvider>
        <OpenTrigger />
        <Navbar />
        <ChoosePathModal />
      </VisitorProvider>
    );

    fireEvent.click(screen.getByText('Open Path'));
    expect(screen.getByText(/WHAT BRINGS YOU HERE/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /I'M HIRING/i }));
    expect(JSON.parse(localStorage.getItem(VISITOR_STORAGE_KEY)).intent).toBe('hiring');
    expect(screen.getAllByText(/grab it here/i).length).toBeGreaterThan(0);
  });

  test('renders Nigerian special-character names cleanly in Hero and Footer', () => {
    const names = ['Ọlámidé', 'Adébáyọ̀', 'Chukwuemeka', 'Ngozi', 'Zoë', 'A'];
    for (const n of names) {
      localStorage.setItem(
        VISITOR_STORAGE_KEY,
        JSON.stringify({ name: n, intent: '', lastVisit: null, lastTrackId: null })
      );
      const { unmount } = render(
        <VisitorProvider>
          <Hero />
          <Footer />
        </VisitorProvider>
      );
      expect(screen.getAllByText(new RegExp(n, 'i')).length).toBeGreaterThan(0);
      unmount();
    }
  });
});
