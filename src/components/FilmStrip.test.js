import React from 'react';
import { render, screen } from '@testing-library/react';
import FilmStrip from './FilmStrip';

describe('FilmStrip Component', () => {
  test('renders nothing when id is invalid', () => {
    const { container } = render(<FilmStrip id="nonexistent-strip" />);
    expect(container.firstChild).toBeNull();
  });

  test('renders film strip with sprocket holes and frames', () => {
    render(<FilmStrip id="strip-work" />);
    const strip = screen.getByRole('region', { name: /stop-motion film strip/i });
    expect(strip).toBeInTheDocument();

    const images = screen.getAllByRole('img');
    expect(images.length).toBeGreaterThan(0);
  });
});
