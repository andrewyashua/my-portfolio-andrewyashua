import React from 'react';
import { render, screen } from '@testing-library/react';
import Sticker from './Sticker';

describe('Sticker Component', () => {
  test('renders sticker with correct alt text and rotation style', () => {
    render(<Sticker id="cutout-01" rotation={5} shadowColor="red" size="sm" alt="Test Sticker" />);
    const img = screen.getByAltText('Test Sticker');
    expect(img).toBeInTheDocument();

    const container = img.closest('.comic-sticker');
    expect(container).toHaveAttribute('data-shadow', 'red');
    expect(container).toHaveStyle({ transform: 'rotate(5deg)' });
  });

  test('cycles shadow color when shadowColor is omitted', () => {
    const { container: c1 } = render(<Sticker id="cutout-01" />);
    const { container: c2 } = render(<Sticker id="cutout-02" />);
    expect(c1.querySelector('.comic-sticker')).toHaveAttribute('data-shadow');
    expect(c2.querySelector('.comic-sticker')).toHaveAttribute('data-shadow');
  });

  test('clamps rotation angle to -8..8 degrees', () => {
    const { container } = render(<Sticker id="cutout-01" rotation={25} />);
    expect(container.querySelector('.comic-sticker')).toHaveStyle({ transform: 'rotate(8deg)' });
  });
});
