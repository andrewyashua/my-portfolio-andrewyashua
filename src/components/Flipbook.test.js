import React from 'react';
import { render, screen } from '@testing-library/react';

// Mock the strips config
jest.mock('../data/strips.json', () => [
  {
    id: 'flip-work',
    source: 'image/video/video_transparent.webm',
    mode: 'alpha',
    frames: 32,
    fps: 8,
    playback: 'loop',
    group: 'flipbooks',
    accent: 'red',
    tilt: '-1.2deg',
    burst: 'CLICK!',
    bubble: 'keep shipping!',
    alt: 'Stop-motion flipbook of Andrew in action',
  },
]);

import Flipbook from './Flipbook';

// Mock IntersectionObserver
beforeAll(() => {
  window.IntersectionObserver = class {
    constructor(cb) { this.cb = cb; }
    observe() {}
    disconnect() {}
  };
});

describe('Flipbook', () => {
  test('renders nothing for unknown id', () => {
    const { container } = render(<Flipbook id="nonexistent" />);
    expect(container.firstChild).toBeNull();
  });

  test('renders flipbook panel with controls', () => {
    render(<Flipbook id="flip-work" />);
    expect(screen.getByRole('img')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /toggle flipbook/i })).toBeInTheDocument();
    expect(screen.getByText(/FRAME/)).toBeInTheDocument();
  });

  test('renders comic extras', () => {
    render(<Flipbook id="flip-work" />);
    expect(screen.getByText('Meanwhile...')).toBeInTheDocument();
    expect(screen.getByText('CLICK!')).toBeInTheDocument();
    expect(screen.getByText('keep shipping!')).toBeInTheDocument();
  });
});
