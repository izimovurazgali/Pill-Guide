import { render, screen } from '@testing-library/react';
import App from './App';

test('renders medicine search page', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /проверка лекарств/i })).toBeInTheDocument();
  expect(screen.getByLabelText(/название или действующее вещество/i)).toBeInTheDocument();
});
