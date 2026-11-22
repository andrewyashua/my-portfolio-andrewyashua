import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Andrew Yashua portfolio', () => {
  render(<App />);
  const headings = screen.getAllByText(/ANDREW YASHUA/i);
  expect(headings.length).toBeGreaterThan(0);
});
