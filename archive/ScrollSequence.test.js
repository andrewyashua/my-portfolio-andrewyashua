import React from 'react';
import { render, screen } from '@testing-library/react';
import ScrollSequence from './ScrollSequence';

// Mock IntersectionObserver
beforeAll(() => {
  global.IntersectionObserver = class {
    constructor(cb) {
      this.cb = cb;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

describe('ScrollSequence Component', () => {
  test('renders nothing when id is invalid or not in config', () => {
    const { container } = render(<ScrollSequence id="invalid-id" />);
    expect(container.firstChild).toBeNull();
  });

  test('renders canvas with role img and aria-label when id is valid', () => {
    render(<ScrollSequence id="seq-hero-work" />);
    const canvas = screen.getByRole('img');
    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveAttribute('aria-label');
  });

  test('renders captions statically under prefers-reduced-motion', () => {
    window.matchMedia = jest.fn().mockImplementation((query) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }));

    render(<ScrollSequence id="seq-hero-work" />);
    expect(screen.getByText(/READY TO SHIP/i)).toBeInTheDocument();
  });
});
