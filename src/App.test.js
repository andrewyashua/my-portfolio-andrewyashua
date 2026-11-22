import React from 'react';
import { render, screen } from '@testing-library/react';

jest.mock(
  'react-router-dom',
  () => ({
    BrowserRouter: ({ children }) => <div>{children}</div>,
    Routes: ({ children }) => <div>{children}</div>,
    Route: ({ element }) => <div>{element}</div>,
  }),
  { virtual: true }
);

jest.mock(
  'lenis',
  () => ({
    __esModule: true,
    default: jest.fn().mockImplementation(() => ({
      raf: jest.fn(),
      destroy: jest.fn(),
    })),
  }),
  { virtual: true }
);

import App from './App';

test('renders Andrew Yashua portfolio', () => {
  render(<App />);
  const headings = screen.getAllByText(/ANDREW YASHUA/i);
  expect(headings.length).toBeGreaterThan(0);
});
