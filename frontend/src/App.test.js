import { render, screen } from '@testing-library/react';
import App from './App';

test('renders facility booking system title', () => {
  render(<App />);
  const headingElement = screen.getByText(/FACILITY BOOKING SYSTEM/i);
  expect(headingElement).toBeInTheDocument();
});
