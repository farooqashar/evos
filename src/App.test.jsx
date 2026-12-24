import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import App from './App';

const { addDoc, collection, getDocs } = vi.hoisted(() => ({
  addDoc: vi.fn(),
  collection: vi.fn(),
  getDocs: vi.fn(),
}));

vi.mock('firebase/firestore', () => ({
  collection,
  query: vi.fn(),
  where: vi.fn(),
  getDocs,
}));

vi.mock('./firebase', () => ({ db: {}, collection, addDoc }));

beforeEach(() => {
  window.history.replaceState(null, '', '/');
});

test('navigates from the home page to About and back', async () => {
  const user = userEvent.setup();
  render(<App />);

  expect(window.location.pathname).toBe('/');
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  await user.click(screen.getByRole('link', { name: 'About EVOS' }));
  expect(window.location.pathname).toBe('/about');
  expect(screen.getByRole('heading', { name: /About Early Verification of Signatures/i })).toBeInTheDocument();

  await user.click(screen.getByRole('link', { name: 'EVOS Logo' }));
  expect(window.location.pathname).toBe('/');
  expect(screen.queryByRole('heading')).not.toBeInTheDocument();
});

test.each([
  ['/about', 'heading', /About Early Verification of Signatures/i],
  ['/addsignature', 'button', 'Add Voter Signature Data'],
  ['/verifysignature', 'button', 'Check Your Signature'],
])('renders the %s deep link without reading or writing Firestore', (path, role, name) => {
  window.history.replaceState(null, '', path);
  render(<App />);

  expect(screen.getByRole(role, { name })).toBeInTheDocument();
  expect(addDoc).not.toHaveBeenCalled();
  expect(getDocs).not.toHaveBeenCalled();
});
